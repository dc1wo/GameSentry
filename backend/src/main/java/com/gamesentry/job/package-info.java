/**
 * 定时任务入口（内容采集、提醒扫描、处罚状态清理等）。
 * 任务仅做触发与调度，业务逻辑回写对应模块应用服务；ShedLock 防止多实例重复执行。
 */
package com.gamesentry.job;
