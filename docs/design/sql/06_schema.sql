-- =============================================================
-- GameSentry / 游哨 首期数据库建表脚本（MySQL 8.0+ / InnoDB / utf8mb4）
-- 对应设计文档：docs/design/06.数据库设计.md
--
-- 全局约定：
--   1. 主键统一为 id BIGINT UNSIGNED AUTO_INCREMENT；
--   2. 不使用物理外键，表间逻辑关联由应用层校验与维护；
--   3. 时间字段统一使用 DATETIME(3) 并以 UTC 存储；业务日期/时间判断按北京时间（UTC+8）；
--   4. 概率/占比字段使用 DECIMAL(7,6) 存储 0~1 之间的小数（例如 2% = 0.020000）；
--   5. 布尔含义字段使用 TINYINT(1)，0=否、1=是；
--   6. 状态/类型字段使用 VARCHAR 存储有限枚举值，取值见各列注释与设计文档；
--   7. 金额/数量等精确数值使用定点数或整数类型，不使用浮点数。
-- =============================================================

SET NAMES utf8mb4;

-- =============================================================
-- 一、账号与权限域（M01 / M02 / M03）
-- =============================================================

-- M01 普通用户账号
CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    email VARCHAR(254) NOT NULL COMMENT '注册邮箱（统一转小写存储，唯一，不区分大小写）',
    password_hash VARCHAR(100) NOT NULL COMMENT '密码哈希（BCrypt，不保存明文）',
    nickname VARCHAR(50) NOT NULL COMMENT '展示昵称（注册时默认生成，当前不支持修改）',
    last_login_at DATETIME(3) NULL COMMENT '最近一次登录成功时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='普通用户账号（M01）';

-- M07 用户按游戏订阅资讯（仅作筛选条件，不产生推送）
CREATE TABLE user_game_subscriptions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id）',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '游戏ID（逻辑关联 games.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '订阅时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_game_subscriptions_user_game (user_id, game_id),
    KEY idx_user_game_subscriptions_game (game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户游戏资讯订阅（M07）';

-- M02 管理平台后台账号（与普通用户体系隔离）
CREATE TABLE admin_accounts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    username VARCHAR(50) NOT NULL COMMENT '后台登录账号（唯一）',
    password_hash VARCHAR(100) NOT NULL COMMENT '密码哈希（BCrypt，不保存明文）',
    display_name VARCHAR(50) NOT NULL COMMENT '后台账号显示名称',
    role VARCHAR(20) NOT NULL COMMENT '角色：super_admin=超级管理员，admin=管理员，operator=运维',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active=启用，disabled=停用',
    last_login_at DATETIME(3) NULL COMMENT '最近一次登录成功时间（UTC）',
    created_by_admin_id BIGINT UNSIGNED NULL COMMENT '创建人后台账号ID（初始化超级管理员为 NULL）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_admin_accounts_username (username),
    KEY idx_admin_accounts_role_status (role, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台账号（M02）';

-- M03 用户处罚记录（禁言 / 封禁）
CREATE TABLE user_punishments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '被处罚用户ID（逻辑关联 users.id）',
    punishment_type VARCHAR(20) NOT NULL COMMENT '处罚类型：mute=禁言，ban=封禁',
    reason VARCHAR(500) NOT NULL COMMENT '处罚原因',
    start_at DATETIME(3) NOT NULL COMMENT '生效时间（UTC）',
    end_at DATETIME(3) NOT NULL COMMENT '到期时间（UTC）',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active=生效中，lifted=已提前解除，expired=已到期',
    lifted_by_admin_id BIGINT UNSIGNED NULL COMMENT '提前解除操作人后台账号ID（逻辑关联 admin_accounts.id）',
    lifted_at DATETIME(3) NULL COMMENT '提前解除时间（UTC）',
    lift_reason VARCHAR(500) NULL COMMENT '提前解除原因',
    created_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '执行处罚的运维后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_user_punishments_user_type_status (user_id, punishment_type, status, end_at),
    KEY idx_user_punishments_status_end (status, end_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户禁言/封禁处罚记录（M03）';

-- =============================================================
-- 二、游戏与规则配置域（M04）
-- =============================================================

-- M04 游戏基础信息
CREATE TABLE games (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    code VARCHAR(32) NOT NULL COMMENT '游戏编码（与适配器对应的稳定标识，如 arknights、endfield）',
    name VARCHAR(100) NOT NULL COMMENT '游戏名称',
    supported_servers VARCHAR(255) NOT NULL COMMENT '支持区服说明（仅展示，如“国服官方服务器”）',
    official_collect_channels VARCHAR(500) NULL COMMENT '官方采集渠道说明（仅说明展示，不驱动实际采集）',
    description TEXT NULL COMMENT '游戏简介',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '展示排序（升序）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_games_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='游戏基础信息（M04）';

-- M04 角色字段模板（扩展字段；角色名称/稀有度为角色档案内置核心字段）
CREATE TABLE character_field_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    field_key VARCHAR(64) NOT NULL COMMENT '字段键（同一游戏内唯一，用于 characters.attributes_json 的键）',
    field_name VARCHAR(64) NOT NULL COMMENT '字段显示名称（同一游戏内唯一）',
    field_type VARCHAR(20) NOT NULL COMMENT '字段类型：text=文本，number=数值，enum=枚举',
    enum_options_json JSON NULL COMMENT '枚举选项（JSON 字符串数组；field_type=enum 时必填）',
    is_required TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否必填：0=否，1=是',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '展示排序（升序）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_character_field_templates_game_key (game_id, field_key),
    UNIQUE KEY uk_character_field_templates_game_name (game_id, field_name),
    KEY idx_character_field_templates_game_sort (game_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='角色字段模板（M04）';

-- M04 公共角色资料库（具体角色档案，由管理员手动维护）
CREATE TABLE characters (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    name VARCHAR(100) NOT NULL COMMENT '角色名称（同一游戏内唯一）',
    rarity TINYINT UNSIGNED NOT NULL COMMENT '稀有度星级（1~6）',
    attributes_json JSON NOT NULL COMMENT '模板扩展字段值（JSON 对象，键为 character_field_templates.field_key）',
    created_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '创建人后台账号ID（逻辑关联 admin_accounts.id）',
    updated_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '最近修改人后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_characters_game_name (game_id, name),
    KEY idx_characters_game_rarity (game_id, rarity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='公共角色资料库/角色档案（M04）';

-- M04/M11 抽卡资源项定义（各游戏可手动输入的资源种类）
CREATE TABLE gacha_resource_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    resource_code VARCHAR(64) NOT NULL COMMENT '资源编码（同一游戏内唯一）',
    name VARCHAR(50) NOT NULL COMMENT '资源名称（如合成玉、寻访凭证、武库配额）',
    unit_name VARCHAR(20) NOT NULL COMMENT '计量单位（如颗、张、次）',
    resource_group VARCHAR(20) NOT NULL DEFAULT 'general' COMMENT '资源分组：character=角色抽卡，weapon=武器抽卡，general=通用',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '展示排序（升序）',
    is_active TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：0=否，1=是',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_resource_items_game_code (game_id, resource_code),
    UNIQUE KEY uk_gacha_resource_items_game_name (game_id, name),
    KEY idx_gacha_resource_items_game_group_sort (game_id, resource_group, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='抽卡资源项定义（M04/M11）';

-- M04 卡池类型（按游戏与池型定义）
CREATE TABLE gacha_pool_types (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    pool_type_code VARCHAR(64) NOT NULL COMMENT '池型业务编码（同一游戏内唯一，如 arknights_standard、arknights_limited、endfield_char_limited、endfield_weapon）',
    name VARCHAR(100) NOT NULL COMMENT '池型名称（同一游戏内唯一）',
    draw_category VARCHAR(20) NOT NULL COMMENT '寻访类别：character=角色寻访，weapon=武器寻访',
    api_category VARCHAR(64) NULL COMMENT '官方接口分类标识：明日方舟 category（normal/anniver_fest/classic/newbee）或终末地 poolType',
    rule_engine VARCHAR(40) NOT NULL COMMENT '计算规则引擎：ak_standard=标准共享类，ak_limited=限定类，ak_classic=中坚类，ak_newbee=新人特惠，ak_special=特殊池，endfield_char_limited=终末地角色限时UP池，endfield_weapon=终末地武器池，not_modeled=仅记录展示',
    is_modeled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否纳入抽卡规划与欧非理论期望建模：0=仅记录展示，1=建模',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '展示排序（升序）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_pool_types_game_code (game_id, pool_type_code),
    UNIQUE KEY uk_gacha_pool_types_game_name (game_id, name),
    KEY idx_gacha_pool_types_game_category (game_id, draw_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='卡池类型（M04）';

-- M04 卡池类型概率/保底规则参数（每个建模池型一行）
CREATE TABLE gacha_pool_type_rules (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    pool_type_id BIGINT UNSIGNED NOT NULL COMMENT '卡池类型ID（逻辑关联 gacha_pool_types.id）',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id，冗余便于查询校验）',
    base_rate DECIMAL(7,6) NOT NULL COMMENT '最高稀有度基础概率（0~1，如 2% = 0.020000）',
    soft_pity_after_misses INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '连续未出最高稀有度达到 N 次后，下一抽开始提升概率；0 表示无软保底',
    soft_pity_increment DECIMAL(7,6) NOT NULL DEFAULT 0.000000 COMMENT '软保底每抽概率递增（0~1，如 2% = 0.020000）',
    hard_pity_pull INT UNSIGNED NOT NULL COMMENT '距离上次最高稀有度的硬保底抽数（1 起始；达到即必出最高稀有度）',
    up_rate DECIMAL(7,6) NOT NULL COMMENT '最高稀有度中为 UP 的占比（0~1）',
    min_pull_batch_size INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '单次抽取最小抽数（一般=1；终末地武器池=10，仅十连）',
    max_target_count INT UNSIGNED NOT NULL DEFAULT 6 COMMENT '满潜/满目标数量（默认 6，可按池型配置）',
    pity_inheritance_mode VARCHAR(20) NOT NULL COMMENT '最高稀有度保底继承方式：shared_group=按继承组跨池共享，per_pool=单池独立，none=不继承',
    pity_inheritance_group VARCHAR(64) NULL COMMENT '保底继承组标识（shared_group 时必填，如 arknights_standard、arknights_classic、endfield_limited_up）',
    mechanism_config_json JSON NOT NULL COMMENT '池型特有机制参数（结构化 JSON，按 rule_engine 约定结构，见设计文档）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_pool_type_rules_pool_type (pool_type_id),
    KEY idx_gacha_pool_type_rules_game (game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='卡池类型规则参数（M04）';

-- M04/M11 卡池规则的直接抽卡资源折算（货币/凭证如何折算为抽数）
CREATE TABLE gacha_rule_draw_resources (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    pool_type_rule_id BIGINT UNSIGNED NOT NULL COMMENT '卡池类型规则ID（逻辑关联 gacha_pool_type_rules.id）',
    resource_item_id BIGINT UNSIGNED NOT NULL COMMENT '资源项ID（逻辑关联 gacha_resource_items.id）',
    consumes_amount BIGINT UNSIGNED NOT NULL COMMENT '一次兑换消耗的资源数量（如合成玉 600、嵌晶玉 500、武库配额 1980）',
    grants_pulls INT UNSIGNED NOT NULL COMMENT '一次兑换获得的抽数（如十连凭证 1→10，武库配额 1980→10）',
    is_primary_currency TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否为主货币（用于展示与资源缺口折算货币）：0=否，1=是',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '展示排序（升序）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_rule_draw_resources_rule_resource (pool_type_rule_id, resource_item_id),
    KEY idx_gacha_rule_draw_resources_resource (resource_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='卡池规则直接抽卡资源折算（M04/M11）';

-- M04/M11 卡池规则的可兑换资源折算（如至纯源石→合成玉、衍质源石→嵌晶玉/武库配额）
CREATE TABLE gacha_rule_resource_conversions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    pool_type_rule_id BIGINT UNSIGNED NOT NULL COMMENT '卡池类型规则ID（逻辑关联 gacha_pool_type_rules.id）',
    source_resource_item_id BIGINT UNSIGNED NOT NULL COMMENT '源资源项ID（逻辑关联 gacha_resource_items.id）',
    target_resource_item_id BIGINT UNSIGNED NOT NULL COMMENT '目标资源项ID（逻辑关联 gacha_resource_items.id）',
    target_amount_per_source_unit DECIMAL(12,4) NOT NULL COMMENT '每 1 单位源资源可兑换的目标资源数量（如 180、75、25）',
    max_source_units_per_batch INT UNSIGNED NULL COMMENT '单次抽取最多可使用的源资源单位数（如终末地武器池单次最多 80 颗衍质源石）；NULL 表示不限制',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_rule_resource_conversions_rule (pool_type_rule_id, source_resource_item_id, target_resource_item_id),
    KEY idx_gacha_rule_resource_conversions_target (target_resource_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='卡池规则资源兑换折算（M04/M11）';

-- M04/M11 具体卡池（用于抽卡规划目标选择与历史记录规则映射）
CREATE TABLE gacha_banners (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    pool_type_id BIGINT UNSIGNED NOT NULL COMMENT '卡池类型ID（逻辑关联 gacha_pool_types.id）',
    name VARCHAR(150) NOT NULL COMMENT '卡池名称',
    external_pool_id VARCHAR(120) NULL COMMENT '官方接口卡池ID（poolId/武器池 poolId；手工维护未提供时为 NULL）',
    external_pool_version INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '复刻池期数（终末地 poolVersion）；非复刻池及明日方舟为 0',
    start_at DATETIME(3) NULL COMMENT '卡池开始时间（UTC，可选展示）',
    end_at DATETIME(3) NULL COMMENT '卡池结束时间（UTC，可选展示）',
    status VARCHAR(20) NOT NULL DEFAULT 'published' COMMENT '状态：published=已发布（可用于规划目标），archived=已归档（不可选）',
    rule_override_json JSON NULL COMMENT '卡池级规则覆盖（JSON 对象；仅覆盖出现的字段，详见设计文档）',
    created_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '创建人后台账号ID（逻辑关联 admin_accounts.id）',
    updated_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '最近修改人后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_banners_game_external_pool (game_id, external_pool_id, external_pool_version),
    KEY idx_gacha_banners_game_type_status (game_id, pool_type_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='具体卡池/规划目标卡池（M04/M11）';

-- M04 平台统一配置（键值型，如抽卡规划 LLM 每日次数上限）
CREATE TABLE platform_configs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    config_key VARCHAR(100) NOT NULL COMMENT '配置键（唯一，如 gacha_plan_llm_daily_limit）',
    config_value VARCHAR(500) NOT NULL COMMENT '配置值（字符串存储，由应用按配置键校验类型与范围）',
    description VARCHAR(255) NULL COMMENT '配置说明',
    updated_by_admin_id BIGINT UNSIGNED NULL COMMENT '最近修改人后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_platform_configs_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='平台统一配置（M04）';

-- =============================================================
-- 三、内容采集、资讯与日历事件（M05 / M07 / M09）
-- =============================================================

-- M05 内容采集任务与失败记录（按游戏+内容类型+来源；重试最多 3 次）
CREATE TABLE collection_tasks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    content_type VARCHAR(20) NOT NULL COMMENT '采集内容类型：news=资讯，event=活动/卡池事件',
    source_key VARCHAR(100) NOT NULL COMMENT '采集来源/适配器标识（线下约定，不做后台配置）',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending=待执行，running=执行中，retrying=等待重试，succeeded=成功，failed=最终失败',
    attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '已尝试次数',
    max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 3 COMMENT '最大尝试次数（业务规则固定为 3）',
    next_retry_at DATETIME(3) NULL COMMENT '下次重试时间（UTC）',
    started_at DATETIME(3) NULL COMMENT '最近一次开始执行时间（UTC）',
    finished_at DATETIME(3) NULL COMMENT '最终结束时间（UTC）',
    last_error VARCHAR(1000) NULL COMMENT '最近一次错误摘要（不包含敏感信息）',
    fetched_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '本次采集抓取条数',
    created_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '本次采集新增条数',
    updated_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '本次采集更新条数',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_collection_tasks_status_retry (status, next_retry_at),
    KEY idx_collection_tasks_game_type_created (game_id, content_type, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='内容采集任务（M05）';

-- M05/M07 资讯
CREATE TABLE news_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    title VARCHAR(200) NOT NULL COMMENT '资讯标题',
    summary VARCHAR(1000) NOT NULL DEFAULT '' COMMENT '资讯摘要',
    content MEDIUMTEXT NOT NULL COMMENT '资讯正文',
    tags_json JSON NULL COMMENT '标签（JSON 字符串数组；仅展示，不用于订阅筛选）',
    source_name VARCHAR(100) NOT NULL COMMENT '资讯来源名称（展示用，如官方公告、官网新闻）',
    source_key VARCHAR(100) NOT NULL COMMENT '采集来源/适配器标识（与 collection_tasks.source_key 对应，用于去重）',
    external_id VARCHAR(200) NOT NULL COMMENT '来源侧内容唯一标识（与 game_id + source_key 共同去重）',
    source_url VARCHAR(1000) NULL COMMENT '来源链接（无链接为空）',
    cover_object_key VARCHAR(500) NULL COMMENT '封面图片对象存储 Key（MinIO；无图为 NULL，前端使用默认装饰图）',
    published_at DATETIME(3) NOT NULL COMMENT '官方发布时间（UTC）',
    collected_at DATETIME(3) NOT NULL COMMENT '最近一次自动采集/更新时间（UTC）',
    is_corrected TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已人工更正：0=否，1=是（后续采集覆盖后重置为 0）',
    corrected_by_admin_id BIGINT UNSIGNED NULL COMMENT '更正人后台账号ID（逻辑关联 admin_accounts.id）',
    corrected_at DATETIME(3) NULL COMMENT '更正时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_news_items_source_external (game_id, source_key, external_id),
    KEY idx_news_items_game_published (game_id, published_at),
    KEY idx_news_items_published (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯内容（M05/M07）';

-- M05/M09 活动与卡池日历事件
CREATE TABLE events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '所属游戏ID（逻辑关联 games.id）',
    event_type VARCHAR(20) NOT NULL COMMENT '事件类型：activity=活动，banner=卡池',
    title VARCHAR(200) NOT NULL COMMENT '事件标题',
    description TEXT NULL COMMENT '事件描述',
    start_at DATETIME(3) NOT NULL COMMENT '开始时间（UTC）',
    end_at DATETIME(3) NOT NULL COMMENT '结束时间（UTC）',
    source_key VARCHAR(100) NOT NULL COMMENT '采集来源/适配器标识（与 collection_tasks.source_key 对应）',
    external_id VARCHAR(200) NOT NULL COMMENT '来源侧内容唯一标识（与 game_id + source_key 共同去重）',
    collected_at DATETIME(3) NOT NULL COMMENT '最近一次自动采集/更新时间（UTC）',
    is_corrected TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已人工更正：0=否，1=是（后续采集覆盖后重置为 0）',
    corrected_by_admin_id BIGINT UNSIGNED NULL COMMENT '更正人后台账号ID（逻辑关联 admin_accounts.id）',
    corrected_at DATETIME(3) NULL COMMENT '更正时间（UTC）',
    is_cancelled TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已取消：0=否，1=是（由运维人工取消）',
    cancelled_by_admin_id BIGINT UNSIGNED NULL COMMENT '取消操作人后台账号ID（逻辑关联 admin_accounts.id）',
    cancelled_at DATETIME(3) NULL COMMENT '取消时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_events_source_external (game_id, source_key, external_id),
    KEY idx_events_game_time (game_id, start_at, end_at),
    KEY idx_events_time_range (start_at, end_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='活动/卡池日历事件（M05/M09）';

-- =============================================================
-- 四、社区评论与治理（M08）
-- =============================================================

-- M08 评论（两级结构：顶层评论 + 回复）
CREATE TABLE comments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    news_id BIGINT UNSIGNED NOT NULL COMMENT '所属资讯ID（逻辑关联 news_items.id）',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '发表评论用户ID（逻辑关联 users.id）',
    top_level_comment_id BIGINT UNSIGNED NULL COMMENT '所属顶层评论ID（逻辑关联 comments.id）；NULL 表示本行即顶层评论',
    reply_to_user_id BIGINT UNSIGNED NULL COMMENT '被回复用户ID（逻辑关联 users.id；回复时填写，用于展示被回复人）',
    content VARCHAR(1000) NOT NULL COMMENT '评论/回复内容',
    is_deleted TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已删除（逻辑删除）：0=否，1=是',
    deleted_by_admin_id BIGINT UNSIGNED NULL COMMENT '删除操作后台账号ID（逻辑关联 admin_accounts.id）',
    deleted_at DATETIME(3) NULL COMMENT '删除时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '发布时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_comments_news_root_created (news_id, top_level_comment_id, created_at),
    KEY idx_comments_root_created (top_level_comment_id, created_at),
    KEY idx_comments_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论与回复（M08）';

-- M08 评论点赞
CREATE TABLE comment_likes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    comment_id BIGINT UNSIGNED NOT NULL COMMENT '评论ID（逻辑关联 comments.id）',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '点赞用户ID（逻辑关联 users.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '点赞时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_comment_likes_comment_user (comment_id, user_id),
    KEY idx_comment_likes_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论点赞（M08）';

-- M08 评论举报（同一用户对同一评论仅允许 1 条待处理举报，由 pending_marker 唯一约束保证）
CREATE TABLE comment_reports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    comment_id BIGINT UNSIGNED NOT NULL COMMENT '被举报评论ID（逻辑关联 comments.id）',
    reporter_user_id BIGINT UNSIGNED NOT NULL COMMENT '举报人用户ID（逻辑关联 users.id）',
    reason_code VARCHAR(30) NOT NULL COMMENT '举报理由编码：provocation=引战/过激言论，false_info=不实信息，ad_spam=广告或骚扰，other=其他',
    reason_detail VARCHAR(500) NULL COMMENT '补充说明（选填）',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '处理状态：pending=待处理，resolved=已处理（评论被删除），ignored=已忽略',
    handled_by_admin_id BIGINT UNSIGNED NULL COMMENT '处理人后台账号ID（逻辑关联 admin_accounts.id）',
    handled_at DATETIME(3) NULL COMMENT '处理时间（UTC）',
    pending_marker TINYINT GENERATED ALWAYS AS (IF(status = 'pending', 1, NULL)) STORED COMMENT '待处理标记（仅用于唯一约束：pending=1，其余=NULL）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '举报时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_comment_reports_comment_reporter_pending (comment_id, reporter_user_id, pending_marker),
    KEY idx_comment_reports_status_created (status, created_at),
    KEY idx_comment_reports_comment (comment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论举报（M08）';

-- M08 敏感词库（管理员维护，新增/移除）
CREATE TABLE sensitive_words (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    word VARCHAR(100) NOT NULL COMMENT '敏感词（唯一）',
    created_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '添加人后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '添加时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_sensitive_words_word (word)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='敏感词库（M08）';

-- =============================================================
-- 五、提醒与消息通知（M10）
-- =============================================================

-- M10 用户按事件类型设置提醒偏好（类型级开关，作为事件提醒默认值）
CREATE TABLE user_reminder_preferences (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id）',
    event_type VARCHAR(20) NOT NULL COMMENT '事件类型：activity=活动，banner=卡池',
    in_app_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '站内消息开关：0=否，1=是',
    email_enabled TINYINT(1) NOT NULL DEFAULT 0 COMMENT '邮件开关：0=否，1=是',
    start_reminder_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '开始时刻提醒点开关：0=否，1=是',
    end_reminder_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '到期前 24 小时提醒点开关：0=否，1=是',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_reminder_preferences_user_type (user_id, event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户事件类型级提醒偏好（M10）';

-- M10 用户对具体事件的提醒设置
CREATE TABLE event_reminders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id）',
    event_id BIGINT UNSIGNED NOT NULL COMMENT '事件ID（逻辑关联 events.id）',
    in_app_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '站内消息开关：0=否，1=是',
    email_enabled TINYINT(1) NOT NULL DEFAULT 0 COMMENT '邮件开关：0=否，1=是',
    start_reminder_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '开始时刻提醒点开关：0=否，1=是',
    end_reminder_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '到期前 24 小时提醒点开关：0=否，1=是',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active=生效中，disabled=用户关闭，cancelled=事件取消而自动取消',
    cancelled_at DATETIME(3) NULL COMMENT '取消时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_event_reminders_user_event (user_id, event_id),
    KEY idx_event_reminders_event_status (event_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户事件提醒设置（M10）';

-- M10 提醒触达计划与结果（按提醒点 + 渠道各一行）
CREATE TABLE reminder_deliveries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    reminder_id BIGINT UNSIGNED NOT NULL COMMENT '事件提醒设置ID（逻辑关联 event_reminders.id）',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id，冗余便于扫描）',
    event_id BIGINT UNSIGNED NOT NULL COMMENT '事件ID（逻辑关联 events.id）',
    remind_point VARCHAR(20) NOT NULL COMMENT '提醒点：start=开始时刻，end_before_24h=到期前24小时',
    channel VARCHAR(20) NOT NULL COMMENT '触达渠道：in_app=站内消息，email=邮件',
    scheduled_at DATETIME(3) NOT NULL COMMENT '计划触达时间（UTC）',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending=待触达，sent=已触达，failed=发送失败（首期不自动重试），cancelled=已取消',
    sent_at DATETIME(3) NULL COMMENT '实际触达/发送时间（UTC）',
    failure_reason VARCHAR(500) NULL COMMENT '失败原因摘要（如邮件发送失败，不含敏感信息）',
    message_id BIGINT UNSIGNED NULL COMMENT '站内消息ID（逻辑关联 messages.id；channel=in_app 且已发送时填写）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_reminder_deliveries_reminder_point_channel (reminder_id, remind_point, channel),
    KEY idx_reminder_deliveries_status_scheduled (status, scheduled_at),
    KEY idx_reminder_deliveries_event (event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='提醒触达计划与结果（M10）';

-- M10 消息中心站内消息
CREATE TABLE messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '接收用户ID（逻辑关联 users.id）',
    message_type VARCHAR(30) NOT NULL COMMENT '消息类型：reminder=提醒触达，announcement=公告发布，punishment=禁言/封禁结果，feedback_status=Bug反馈状态变更，feedback_reply=Bug反馈运维回复，report_result=举报处理结果（评论被删除）',
    title VARCHAR(200) NOT NULL COMMENT '消息标题（业务事件快照）',
    content TEXT NOT NULL COMMENT '消息内容（业务事件快照）',
    related_type VARCHAR(30) NULL COMMENT '关联业务对象类型：event/announcement/punishment/bug_feedback/comment_report/comment 等',
    related_id BIGINT UNSIGNED NULL COMMENT '关联业务对象ID',
    is_read TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读：0=未读，1=已读',
    read_at DATETIME(3) NULL COMMENT '已读时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_messages_user_read_created (user_id, is_read, created_at),
    KEY idx_messages_user_created (user_id, created_at),
    KEY idx_messages_type_related (message_type, related_type, related_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='站内消息中心（M10）';

-- =============================================================
-- 六、账号绑定与抽卡记录（M06 / M15）
-- =============================================================

-- M06 用户绑定的游戏账号（仅用于历史抽卡记录同步；解绑采用逻辑状态，记录长期保留）
CREATE TABLE account_bindings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id）',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '游戏ID（逻辑关联 games.id）',
    game_account_uid VARCHAR(100) NOT NULL COMMENT '官方游戏账号UID（官服）',
    nickname VARCHAR(100) NULL COMMENT '官方账号昵称（同步时获取，仅展示）',
    channel_code VARCHAR(30) NOT NULL DEFAULT 'official' COMMENT '区服编码：official=国服官方服务器（首期仅此值）',
    server_id VARCHAR(50) NULL COMMENT '官方服务器/区服标识（如终末地 serverId，供适配器使用）',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '绑定状态：active=已绑定，unbound=已解绑（记录保留、不展示）',
    bound_at DATETIME(3) NOT NULL COMMENT '本次绑定生效时间（UTC）',
    unbound_at DATETIME(3) NULL COMMENT '解绑时间（UTC）',
    last_sync_at DATETIME(3) NULL COMMENT '最近一次同步尝试时间（UTC）',
    last_sync_status VARCHAR(20) NOT NULL DEFAULT 'never' COMMENT '最近一次同步状态：never=未同步，syncing=同步中，success=成功，failed=失败',
    last_sync_error VARCHAR(500) NULL COMMENT '最近一次同步失败原因摘要（不含凭证/敏感信息）',
    last_success_sync_at DATETIME(3) NULL COMMENT '最近一次同步成功时间（UTC）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_account_bindings_user_game_uid (user_id, game_id, game_account_uid),
    KEY idx_account_bindings_user_game_status (user_id, game_id, status),
    KEY idx_account_bindings_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户游戏账号绑定（M06）';

-- M15 历史抽卡记录（长期保留；按绑定账号 + 接口记录唯一键去重）
CREATE TABLE gacha_records (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id，冗余便于按用户查询与权限校验）',
    binding_id BIGINT UNSIGNED NOT NULL COMMENT '绑定账号ID（逻辑关联 account_bindings.id）',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '游戏ID（逻辑关联 games.id）',
    record_category VARCHAR(20) NOT NULL COMMENT '记录类别：character=角色寻访，weapon=武器寻访（终末地）',
    external_record_key VARCHAR(191) NOT NULL COMMENT '绑定账号内记录唯一键（明日方舟：category|poolId|gachaTs|pos|charId；终末地：seqId 或合规拼接键）',
    api_category VARCHAR(64) NULL COMMENT '接口返回的分类/池类型标识（明日方舟 category；终末地 poolType）',
    pool_external_id VARCHAR(120) NULL COMMENT '接口返回卡池ID（poolId）',
    pool_name VARCHAR(150) NULL COMMENT '接口返回卡池名称（poolName）',
    pool_version INT UNSIGNED NULL COMMENT '接口返回卡池期数（终末地 poolVersion）',
    item_external_id VARCHAR(120) NULL COMMENT '获得的角色/武器ID（charId/weaponId；赠礼等可能为空）',
    item_name VARCHAR(150) NULL COMMENT '获得的角色/武器名称（charName/weaponName）',
    display_text VARCHAR(255) NULL COMMENT '接口优先展示文案（nameText；非空时优先于 item_name 展示）',
    item_type VARCHAR(50) NULL COMMENT '武器类型等扩展属性（weaponType）',
    rarity_raw SMALLINT UNSIGNED NULL COMMENT '接口原始稀有度值（明日方舟 rarity 2~5；终末地 rarity 原始值）',
    star_level TINYINT UNSIGNED NULL COMMENT '归一化星级（1~6；无法识别时为 NULL）',
    is_new TINYINT(1) NULL COMMENT '是否首次获得（接口 isNew；接口未返回时为 NULL）',
    is_free TINYINT(1) NULL COMMENT '是否免费寻访（接口 isFree；接口未返回时为 NULL）',
    record_kind VARCHAR(50) NULL COMMENT '接口原始记录类别（kind；赠礼/扩展条目等）',
    record_class VARCHAR(30) NOT NULL DEFAULT 'normal_draw' COMMENT '规则分类：normal_draw=常规抽卡（计入垫抽/欧非），gift_draw=赠礼独立十连（不计垫抽，单独统计赠礼抽数），bonus_item=信物等非抽卡奖励，weapon_gift=武器赠礼，other=其他扩展记录（仅展示）',
    gacha_ts DATETIME(3) NOT NULL COMMENT '寻访时间（UTC，由接口毫秒级时间戳转换）',
    sequence_pos INT NULL COMMENT '明日方舟接口 pos（同一批次内位置游标）',
    seq_id VARCHAR(100) NULL COMMENT '终末地接口 seqId（记录唯一序列号/分页游标）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '入库时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_gacha_records_binding_record_key (binding_id, external_record_key),
    KEY idx_gacha_records_binding_category_ts (binding_id, record_category, gacha_ts),
    KEY idx_gacha_records_user_game_category_ts (user_id, game_id, record_category, gacha_ts),
    KEY idx_gacha_records_binding_pool (binding_id, pool_external_id),
    KEY idx_gacha_records_user_game_item (user_id, game_id, record_category, item_external_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='历史抽卡记录（M15）';

-- =============================================================
-- 七、抽卡规划手动资源（M11）
-- =============================================================

-- M11 用户手动抽卡资源主记录（按“用户 + 游戏 + 绑定账号”唯一）
CREATE TABLE user_gacha_resources (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID（逻辑关联 users.id）',
    game_id BIGINT UNSIGNED NOT NULL COMMENT '游戏ID（逻辑关联 games.id）',
    binding_id BIGINT UNSIGNED NOT NULL COMMENT '绑定账号ID（逻辑关联 account_bindings.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_gacha_resources_binding (binding_id),
    KEY idx_user_gacha_resources_user_game (user_id, game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户抽卡规划手动资源主记录（M11）';

-- M11 用户手动输入的资源分项
CREATE TABLE user_gacha_resource_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_gacha_resource_id BIGINT UNSIGNED NOT NULL COMMENT '手动资源主记录ID（逻辑关联 user_gacha_resources.id）',
    resource_item_id BIGINT UNSIGNED NOT NULL COMMENT '资源项ID（逻辑关联 gacha_resource_items.id）',
    amount BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '手动输入的资源数量（非负整数）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_gacha_resource_items_resource (user_gacha_resource_id, resource_item_id),
    KEY idx_user_gacha_resource_items_item (resource_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户手动输入的资源分项（M11）';

-- =============================================================
-- 八、公告、Bug 反馈与审计（M12 / M13 / M14）
-- =============================================================

-- M12 公告（下线保留记录；删除为物理删除，审计日志保留变更快照）
CREATE TABLE announcements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    title VARCHAR(200) NOT NULL COMMENT '公告标题',
    content TEXT NOT NULL COMMENT '公告内容',
    scope VARCHAR(20) NOT NULL COMMENT '公告范围：global=全站公告，game=单游戏公告',
    game_id BIGINT UNSIGNED NULL COMMENT '所属游戏ID（逻辑关联 games.id；scope=game 时必填，global 时为 NULL）',
    is_pinned TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶：0=否，1=是（置顶数量不限）',
    status VARCHAR(20) NOT NULL DEFAULT 'published' COMMENT '状态：published=已发布，offline=已下线（保留记录，停止展示）',
    effective_at DATETIME(3) NOT NULL COMMENT '生效时间（UTC）',
    expires_at DATETIME(3) NOT NULL COMMENT '失效时间（UTC）',
    published_at DATETIME(3) NOT NULL COMMENT '发布时间（UTC，用于排序与消息触发）',
    offline_at DATETIME(3) NULL COMMENT '下线时间（UTC）',
    created_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '发布人后台账号ID（逻辑关联 admin_accounts.id）',
    updated_by_admin_id BIGINT UNSIGNED NOT NULL COMMENT '最近修改人后台账号ID（逻辑关联 admin_accounts.id）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_announcements_visible (status, scope, game_id, is_pinned, published_at),
    KEY idx_announcements_effective (effective_at, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='公告（M12）';

-- M13 Bug 反馈
CREATE TABLE bug_feedbacks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '提交用户ID（逻辑关联 users.id）',
    page_name VARCHAR(100) NULL COMMENT '关联页面（选填）',
    description TEXT NOT NULL COMMENT '问题描述',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '处理状态：pending=待处理，in_progress=处理中，resolved=已解决',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '提交时间（UTC）',
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_bug_feedbacks_user_created (user_id, created_at),
    KEY idx_bug_feedbacks_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug 反馈（M13）';

-- M13 Bug 反馈截图（每条反馈最多 3 张，由应用层校验数量）
CREATE TABLE bug_feedback_screenshots (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    feedback_id BIGINT UNSIGNED NOT NULL COMMENT 'Bug反馈ID（逻辑关联 bug_feedbacks.id）',
    object_key VARCHAR(500) NOT NULL COMMENT '对象存储 Key（MinIO）',
    original_file_name VARCHAR(255) NULL COMMENT '原始文件名（仅展示/下载用）',
    content_type VARCHAR(50) NOT NULL COMMENT '文件 MIME 类型：image/jpeg、image/png、image/webp',
    file_size_bytes INT UNSIGNED NOT NULL COMMENT '文件大小（字节，≤5MB=5242880）',
    sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序（0~2）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '上传/创建时间（UTC）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_bug_feedback_screenshots_feedback_sort (feedback_id, sort_order),
    KEY idx_bug_feedback_screenshots_feedback (feedback_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug 反馈截图（M13）';

-- M13 Bug 反馈运维回复（支持多次追加）
CREATE TABLE bug_feedback_replies (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    feedback_id BIGINT UNSIGNED NOT NULL COMMENT 'Bug反馈ID（逻辑关联 bug_feedbacks.id）',
    admin_id BIGINT UNSIGNED NOT NULL COMMENT '回复运维后台账号ID（逻辑关联 admin_accounts.id）',
    content TEXT NOT NULL COMMENT '回复内容',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '回复时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_bug_feedback_replies_feedback_created (feedback_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug 反馈运维回复（M13）';

-- M14 审计日志（只增不改、长期保留；不记录密码内容）
CREATE TABLE audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    operator_admin_id BIGINT UNSIGNED NOT NULL COMMENT '操作人后台账号ID（逻辑关联 admin_accounts.id）',
    operator_username VARCHAR(50) NOT NULL COMMENT '操作人登录账号快照',
    operator_role VARCHAR(20) NOT NULL COMMENT '操作人角色快照：super_admin/admin/operator',
    action_type VARCHAR(50) NOT NULL COMMENT '操作类型编码（如 admin_login、admin_account_create、admin_account_disable、admin_account_enable、admin_account_role_change、admin_password_reset、admin_password_change、data_config_change、data_correction、platform_config_change、announcement_publish、announcement_edit、announcement_offline、announcement_delete、announcement_pin、comment_delete、user_mute、user_ban、punishment_lift、sensitive_word_add、sensitive_word_remove）',
    target_type VARCHAR(50) NOT NULL COMMENT '操作对象类型（如 admin_account、game、character、pool_type、pool_type_rule、banner、platform_config、news_item、event、announcement、comment、user、punishment、sensitive_word）',
    target_id BIGINT UNSIGNED NULL COMMENT '操作对象ID（如适用）',
    target_label VARCHAR(255) NULL COMMENT '操作对象展示名称/摘要快照（便于检索与留存）',
    before_content_json JSON NULL COMMENT '修改前内容快照（JSON；不包含密码等敏感信息）',
    after_content_json JSON NULL COMMENT '修改后内容快照（JSON；不包含密码等敏感信息）',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '操作时间（UTC）',
    PRIMARY KEY (id),
    KEY idx_audit_logs_action_created (action_type, created_at),
    KEY idx_audit_logs_operator_created (operator_admin_id, created_at),
    KEY idx_audit_logs_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='管理平台审计日志（M14）';
