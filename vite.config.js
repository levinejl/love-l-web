/*
 * @Author: TanXJ
 * @Date: 2025-12-30 10:58:06
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-01 14:15:24
 * @Description: Vite 配置文件
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			"@": path.resolve("./src"),
		},
	},
	server: {
		proxy: {
			// 高德天气代理
			'/amap-weather-api': {
				target: 'https://restapi.amap.com',
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/amap-weather-api/, '')
			},
			// 祝福信息 & QQ信息服务代理
			'/bless-api': {
				target: 'https://loveli.kikiw.cn',
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/bless-api/, '')
			}
		},
	},
});
