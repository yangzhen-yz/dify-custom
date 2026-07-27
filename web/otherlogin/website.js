/**
 * 全局配置文件
 */
export default {
  title: 'CMES一体化平台',
  logo: 'S',
  key: 'saber', //配置主键,目前用于存储
  indexTitle: 'CMES',
  clientId: 'saber3', // 客户端id
  clientSecret: 'saber3_secret', // 客户端密钥
  tenantMode: true, // 是否开启租户模式
  tenantId: '000000', // 管理组租户编号
  captchaMode: true, // 是否开启验证码模式
  switchMode: false, // 是否开启部门切换模式
  lockPage: '/lock',
  tokenTime: 3000,
  tokenHeader: 'Cmes-Auth',
  //http的status默认放行不才用统一处理的,
  statusWhiteList: [],
  //配置首页不可关闭
  setting: {
    sidebar: 'vertical',
    tag: true,
    debug: true,
    collapse: true,
    search: true,
    lock: true,
    screenshot: true,
    fullscren: true,
    theme: true,
    menu: true,
  },
  fistPage: {
    name: '首页',
    path: '/wel/index',
  },
  //配置菜单的属性
  menu: {
    iconDefault: 'icon-caidan',
    label: 'name',
    path: 'path',
    icon: 'source',
    children: 'children',
    query: 'query',
    href: 'path',
    meta: 'meta',
  },
  // 流程设计器类型(true->nutflow,false->flowable)
  designMode: true,
  // 流程设计器地址(flowable模式)
  designUrl: 'http://localhost:9999',
  // 第三方系统授权地址
  authUrl: 'http://localhost/cmes-auth/oauth/render',
  // 报表设计器地址(cloud端口为8108,boot端口为80)
  reportUrl: 'http://localhost:8108/ureport',
  // 单点登录系统认证(cmes-auth服务的地)
  ssoUrl: 'http://localhost:8100/oauth/authorize?client_id=saber3&response_type=code&redirect_uri=',
  // 单点登录回调地址(Saber服务的登录界面地址)
  redirectUri: 'http://localhost:2888/login',
  // caLoginUrl: 'http://he.uts.cma:18010/idp/oauth2/authorize',
  caLogoutUrl: 'http://he.uts.cma:18010/idp/profile/OAUTH2/Redirect/GLO',
  caClientId: 'HBPI',
  caLoginPath: 'http://10.48.37.97:9991/login',
  caResponseType: 'code',

    // 单点登录回调地址(Saber服务的登录界面地址)
    caLoginUrl: 'http://gz.uts.cma:18010/idp/oauth2/authorize',
    caClientId: 'GZYTHPT',
    caResponseType: 'code',
    caQuitUrl:'http://gz.uts.cma:18010/idp/profile/OAUTH2/Redirect/GLO?redirctToUrl={redirectUrl}&redirectToLogin=true&entityId=GZYTHPT',
    loginPath: "/login"
};
