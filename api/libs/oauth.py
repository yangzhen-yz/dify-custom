import os
import time
import urllib.parse
from dataclasses import dataclass
from typing import Optional

import requests


@dataclass
class OAuthUserInfo:
    id: str
    name: str
    email: str


class OAuth:
    def __init__(self, client_id: str, client_secret: str, redirect_uri: str):
        self.client_id = client_id
        self.client_secret = client_secret
        self.redirect_uri = redirect_uri

    def get_authorization_url(self):
        raise NotImplementedError()

    def get_access_token(self, code: str):
        raise NotImplementedError()

    def get_raw_user_info(self, token: str):
        raise NotImplementedError()

    def get_user_info(self, token: str) -> OAuthUserInfo:
        raw_info = self.get_raw_user_info(token)
        return self._transform_user_info(raw_info)

    def _transform_user_info(self, raw_info: dict) -> OAuthUserInfo:
        raise NotImplementedError()


class GitHubOAuth(OAuth):
    _AUTH_URL = "https://github.com/login/oauth/authorize"
    _TOKEN_URL = "https://github.com/login/oauth/access_token"
    _USER_INFO_URL = "https://api.github.com/user"
    _EMAIL_INFO_URL = "https://api.github.com/user/emails"

    def get_authorization_url(self, invite_token: Optional[str] = None):
        params = {
            "client_id": self.client_id,
            "redirect_uri": self.redirect_uri,
            "scope": "user:email",  # Request only basic user information
        }
        if invite_token:
            params["state"] = invite_token
        return f"{self._AUTH_URL}?{urllib.parse.urlencode(params)}"

    def get_access_token(self, code: str):
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "code": code,
            "redirect_uri": self.redirect_uri,
        }
        headers = {"Accept": "application/json"}
        response = requests.post(self._TOKEN_URL, data=data, headers=headers)

        response_json = response.json()
        access_token = response_json.get("access_token")

        if not access_token:
            raise ValueError(f"Error in GitHub OAuth: {response_json}")

        return access_token

    def get_raw_user_info(self, token: str):
        headers = {"Authorization": f"token {token}"}
        response = requests.get(self._USER_INFO_URL, headers=headers)
        response.raise_for_status()
        user_info = response.json()

        email_response = requests.get(self._EMAIL_INFO_URL, headers=headers)
        email_info = email_response.json()
        primary_email: dict = next((email for email in email_info if email["primary"] == True), {})

        return {**user_info, "email": primary_email.get("email", "")}

    def _transform_user_info(self, raw_info: dict) -> OAuthUserInfo:
        email = raw_info.get("email")
        if not email:
            email = f"{raw_info['id']}+{raw_info['login']}@users.noreply.github.com"
        return OAuthUserInfo(id=str(raw_info["id"]), name=raw_info["name"], email=email)


class GoogleOAuth(OAuth):
    _AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
    _TOKEN_URL = "https://oauth2.googleapis.com/token"
    _USER_INFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"

    def get_authorization_url(self, invite_token: Optional[str] = None):
        params = {
            "client_id": self.client_id,
            "response_type": "code",
            "redirect_uri": self.redirect_uri,
            "scope": "openid email",
        }
        if invite_token:
            params["state"] = invite_token
        return f"{self._AUTH_URL}?{urllib.parse.urlencode(params)}"

    def get_access_token(self, code: str):
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": self.redirect_uri,
        }
        headers = {"Accept": "application/json"}
        response = requests.post(self._TOKEN_URL, data=data, headers=headers)

        response_json = response.json()
        access_token = response_json.get("access_token")

        if not access_token:
            raise ValueError(f"Error in Google OAuth: {response_json}")

        return access_token

    def get_raw_user_info(self, token: str):
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(self._USER_INFO_URL, headers=headers)
        response.raise_for_status()
        return response.json()

    def _transform_user_info(self, raw_info: dict) -> OAuthUserInfo:
        return OAuthUserInfo(id=str(raw_info["sub"]), name="", email=raw_info["email"])


class CAOAuth(OAuth):
    """
    气象局统一身份认证（CA）OAuth2 集成。
    基于 Authorization Code 标准流程。

    实际授权入口为 CA 的标准 OAuth2 authorize 端点：
      http://gz.uts.cma:18010/idp/oauth2/authorize
        ?client_id=qxyth
        &redirect_uri=<回调地址>
        &response_type=code
        &state=<随机值>
        [&SecurityID=<可选>]

    访问该端点后，CA 服务端会自动重定向到认证链登录页
      /idp/authcenter/ActionAuthChain?entityId=qxyth
    用户完成认证后，CA 携带 code 回调到 redirect_uri。

    环境变量配置（docker/.env）：
      CA_OAUTH_BASE_URL   - CA 授权服务器基础地址（含端口），如 http://gz.uts.cma:18010
      CA_ENTITY_ID        - CA 应用标识（entityId），如 qxyth；同时用作 OAuth 的 client_id
      CA_CLIENT_ID        - 可选：若 CA 用独立 client_id 则填，否则留空（默认等同 entityId）
      CA_CLIENT_SECRET    - CA 分配的客户端密钥（部分 CA 不需要时可留空）
      CA_SECURITY_ID      - 可选：部分 CA 认证链要求携带的 SecurityID，无需则可留空
    """

    def __init__(self, client_id: str, client_secret: str, redirect_uri: str,
                 base_url: str = None, entity_id: str = None):
        super().__init__(client_id, client_secret, redirect_uri)
        # 基础地址：默认从环境变量读取，也可通过参数覆盖
        self._base_url = (base_url or
                          os.environ.get('CA_OAUTH_BASE_URL', '')
                          ).rstrip('/')
        # 应用标识 entityId（贵州 CA 用 entityId 标识应用，如 qxyth）
        self._entity_id = entity_id or os.environ.get('CA_ENTITY_ID', '')
        # 可选 SecurityID（部分 CA 认证链需要）
        self._security_id = (os.environ.get('CA_SECURITY_ID', '') or '').strip()
        # 标准 OAuth2 授权端点（CA 内部会重定向到 ActionAuthChain 登录页）
        self._AUTH_URL = f"{self._base_url}/idp/oauth2/authorize"
        # token / userinfo 端点（标准 OAuth2 / OIDC 模式）
        self._TOKEN_URL = f"{self._base_url}/idp/oauth2/getToken"
        self._USER_INFO_URL = f"{self._base_url}/idp/oauth2/getUserInfo"

    def _effective_client_id(self) -> str:
        """授权请求里的 client_id：优先用 CA_CLIENT_ID，否则回退到 entityId（qxyth）。"""
        cid = (self.client_id or "").strip()
        if cid and not cid.startswith("#"):
            return cid
        return (self._entity_id or "").strip()

    def get_authorization_url(self, invite_token: Optional[str] = None):
        params = {
            "client_id": self._effective_client_id(),
            "response_type": "code",
            "redirect_uri": self.redirect_uri,
        }
        # 部分 CA 认证链要求携带 SecurityID（可选）
        if self._security_id:
            params["SecurityID"] = self._security_id
        # state：用于防 CSRF / 传递邀请 token
        if invite_token:
            params["state"] = invite_token
        else:
            params["state"] = str(time.time())
        return f"{self._AUTH_URL}?{urllib.parse.urlencode(params)}"

    def get_access_token(self, code: str):
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": self.redirect_uri,
        }
        headers = {"Accept": "application/json"}
        response = requests.post(self._TOKEN_URL, data=data, headers=headers)

        response_json = response.json()
        access_token = response_json.get("access_token")

        if not access_token:
            raise ValueError(f"Error in CA OAuth token exchange: {response_json}")

        return access_token

    def get_raw_user_info(self, token: str):
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(self._USER_INFO_URL, headers=headers)
        response.raise_for_status()
        return response.json()

    def _transform_user_info(self, raw_info: dict) -> OAuthUserInfo:
        """
        将 CA 返回的用户信息映射为 Dify 的 OAuthUserInfo。

        CA 典型返回字段（因版本不同可能变化）：
          - preferred_username / sub / username → 用户账号（作为 Dify 的 email 字段）
          - name / displayName              → 用户姓名
          - email                           → 邮箱（可能为空）

        优先使用 preferred_username 作为账号标识，
        与之前批量导入的 pmf_user.account 值匹配。
        """
        # 账号标识：优先用 preferred_username，其次 sub，再次 username
        account_id = (raw_info.get("preferred_username")
                      or raw_info.get("sub")
                      or raw_info.get("username")
                      or "")
        # 姓名
        name = (raw_info.get("name")
                or raw_info.get("displayName")
                or account_id
                or "CA User")
        # 邮箱：CA 可能不返回邮箱，此时用账号代替
        email = raw_info.get("email") or account_id

        return OAuthUserInfo(
            id=account_id,
            name=name,
            email=email,
        )
