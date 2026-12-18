package com.gamesentry.modules.admin_account.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.gamesentry.modules.admin_account.domain.AdminAccount;
import org.apache.ibatis.annotations.Mapper;

/**
 * 后台账号数据访问。
 */
@Mapper
public interface AdminAccountMapper extends BaseMapper<AdminAccount> {
}
