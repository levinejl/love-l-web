/*
 * @Author: TanXJ
 * @Date: 2025-12-30 11:31:10
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-01 17:21:14
 * @Description:
 */
import axios from "@/axios";

const AMAP_KEY = "c0ea59b64d3ede885b8028f41157ed68";

// 1. 高德 IP 定位 (获取当前用户 adcode)
export const getIpLocation = () => {
	return axios({
		url: "/amap-weather-api/v3/ip",
		method: "get",
		params: { key: AMAP_KEY },
		baseURL: "",
	});
};

// 2. 高德天气 (extensions=all 获取预报)
export const getWeatherForecast = adcode => {
	return axios({
		url: "/amap-weather-api/v3/weather/weatherInfo",
		method: "get",
		params: {
			key: AMAP_KEY,
			city: adcode,
			extensions: "all",
		},
		baseURL: "",
	});
};

// 3. 获取 QQ 信息及位置 (你的后端服务)
export const getQQInfo = (qq) => {
    return axios({
        url: "/bless-api/admin/infoService.php", // 使用代理前缀
        method: "post",
        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
        data: `action=qq&qq=${qq}`,
        baseURL: "",
    });
};
