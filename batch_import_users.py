"""
Dify 批量导入用户脚本
从 pmf 库 pmf_user 表读取 account/name，批量写入 Dify 数据库（accounts + tenants + tenant_account_joins）

逻辑说明：
- Dify 的"可登录用户" = accounts + tenant_account_joins + tenants 三表联合实体
- 手动只插 accounts 无法登录（缺少 workspace 关联）
- 本脚本将用户全部加入同一个工作空间（参数 DEFAULT_TENANT_ID 指定，默认用已有第一个 tenant）
- 密码使用 Dify 原生 pbkdf2+base64 格式，默认统一为 'Abcd1234'
"""
import psycopg2
import hashlib
import base64
import secrets
import binascii
import uuid

# ==================== 配置 ====================
SOURCE_DB = {
    "host": "10.203.4.10",
    "port": 15432,
    "user": "yth",
    "password": "A9TiBqqOQ",
    "dbname": "pmf",
}

TARGET_DB = {
    "host": "192.168.163.132",
    "port": 5432,
    "user": "postgres",
    "password": "difyai123456",
    "dbname": "dify",
}

DEFAULT_PASSWORD = "Abcd1234"        # 所有导入用户统一密码
DEFAULT_TENANT_ID = None             # None = 自动使用已有第一个 tenant
DRY_RUN = False                      # True = 只模拟不写入

# ==================== 密码哈希 (与 Dify libs/password.py 一致) ====================
def hash_password(pwd):
    salt = secrets.token_bytes(16)
    password_salt = base64.b64encode(salt).decode()
    dk = hashlib.pbkdf2_hmac("sha256", pwd.encode(), salt, 10000)
    password = base64.b64encode(binascii.hexlify(dk)).decode()
    return password, password_salt

# ==================== 主流程 ====================
def main():
    src = psycopg2.connect(**SOURCE_DB)
    s_cur = src.cursor()

    tgt = psycopg2.connect(**TARGET_DB)
    t_cur = tgt.cursor()

    # 1. 确定目标 tenant
    if DEFAULT_TENANT_ID:
        tenant_id = DEFAULT_TENANT_ID
    else:
        t_cur.execute("SELECT id FROM tenants ORDER BY created_at LIMIT 1")
        row = t_cur.fetchone()
        if not row:
            print("ERROR: 目标库没有 tenants，请先创建/初始化工作空间")
            return
        tenant_id = row[0]
    print(f"目标工作空间 tenant_id = {tenant_id}")

    # 2. 读取源账号
    s_cur.execute("""
        SELECT account, COALESCE(NULLIF(name,''), account), COALESCE(NULLIF(email,''), NULL)
        FROM pmf_user
        WHERE is_deleted = 0
          AND account IS NOT NULL
          AND account <> ''
        ORDER BY account
    """)
    rows = s_cur.fetchall()
    print(f"源库待导入账号数: {len(rows)}")

    # 3. 获取已存在 email，避免唯一约束冲突
    t_cur.execute("SELECT email FROM accounts")
    existing = set(r[0] for r in t_cur.fetchall())

    inserted = 0
    skipped = 0
    errors = []

    try:
        for account, name, email in rows:
            # email 用 account 填充（Dify email 唯一且非空）
            login_id = account
            if login_id in existing:
                skipped += 1
                continue

            acc_id = str(uuid.uuid4())
            password, salt = hash_password(DEFAULT_PASSWORD)

            if not DRY_RUN:
                # accounts
                t_cur.execute("""
                    INSERT INTO accounts
                    (id, name, email, password, password_salt, interface_language,
                     interface_theme, timezone, status, last_active_at, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, 'zh-Hans', 'light', 'Asia/Shanghai',
                            'active', now(), now(), now())
                """, (acc_id, name, login_id, password, salt))

                # tenant_account_joins
                t_cur.execute("""
                    INSERT INTO tenant_account_joins
                    (id, tenant_id, account_id, current, role, created_at, updated_at)
                    VALUES (%s, %s, %s, true, 'normal', now(), now())
                """, (str(uuid.uuid4()), tenant_id, acc_id))

            existing.add(login_id)
            inserted += 1

        if not DRY_RUN:
            tgt.commit()
    except Exception as e:
        tgt.rollback()
        errors.append(str(e))
        print(f"ERROR: {e}")
    finally:
        src.close()
        tgt.close()

    print(f"\n=== 完成 ===")
    print(f"成功插入: {inserted}")
    print(f"跳过(已存在): {skipped}")
    if errors:
        print(f"错误: {len(errors)}")
    if DRY_RUN:
        print("(DRY_RUN 模式，未实际写入)")

if __name__ == "__main__":
    main()
