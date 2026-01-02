/*
 * @Author: TanXJ
 * @Date: 2025-12-30 11:28:58
 * @LastEditors: TanXJ
 * @LastEditTime: 2025-12-30 11:29:07
 * @Description: axios 二次封装
 */
import axios from "axios";

var request = axios.create({
	baseURL: "/", // 请求根路径
	timeout: 20000, // 请求超时时间
	headers: {}, // 请求头
});

//请求拦截器
request.interceptors.request.use(
	config => {
		const token = localStorage.getItem("token");
		if (token) {
			config.headers["token"] = token; //请求头添加token
		}
		return config;

		// return {
		//     ...config,
		//     token: token //添加token
		// }
	},
	err => {
		//请求错误做些什么
		return Promise.reject(err);
	}
);

// 响应拦截器  后端给前端参数
request.interceptors.response.use(
	response => {
		//对响应数据做些什么
		//取消加载
		return response.data;
	},
	err => {
		//请求失败也要取消加载
		alert(err);
		return Promise.reject(err); //抛出错误,把错误抛给谁? 谁调		用它发请求就给谁
	}
);
//导出请求对象
export default request;
