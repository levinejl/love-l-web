/*
 * @Author: TanXJ
 * @Date: 2025-12-30 11:19:41
 * @LastEditors: TanXJ
 * @LastEditTime: 2025-12-30 15:44:19
 * @Description: 情侣网站路由配置（history模式 + 页面标题）
 */
import { createRouter, createWebHistory } from "vue-router";

// 引入各页面组件（请确保路径和实际文件一致）
import Index from "@/page/Index.vue"; // 予你朝夕（首页）
// import Moments from "@/page/Moments.vue"; // 时光碎片
import Footprints from "@/page/Footprints.vue"; // 步履山河
import Gallery from "@/page/Gallery.vue"; // 光影之间
import Memories from "@/page/Memories.vue"; // 心动清单
import Messages from "@/page/Messages.vue"; // 絮语寄情
import OurStory from "@/page/OurStory.vue"; // 我们俩

const routes = [
	{ path: "/", name: "Index", component: Index, meta: { title: "予你朝夕 - 朝暮与共 岁岁年年" } },
	{ path: "/footprints", name: "Footprints", component: Footprints, meta: { title: "步履山河 - 步履所至 皆是温柔" } },
	// { path: "/moments", name: "Moments", component: Moments, meta: { title: "时光碎片 - 捡拾细碎的温柔" } },
	{ path: "/gallery", name: "Gallery", component: Gallery, meta: { title: "光影之间 - 帧帧皆是满心欢喜" } },
	{ path: "/memories", name: "Memories", component: Memories, meta: { title: "心动清单 - 落笔皆是心动时分" } },
	{ path: "/messages", name: "Messages", component: Messages, meta: { title: "絮语寄情 - 软语寄情 予你温柔" } },
	{ path: "/our-story", name: "OurStory", component: OurStory, meta: { title: "我们俩 - 岁岁年年 只我们俩" } },
];

const router = createRouter({
	history: createWebHistory(), // 无#的history模式
	routes,
});

// 导航守卫：动态设置浏览器标签页标题
router.beforeEach((to, from, next) => {
	// 如果路由配置了title，就设置页面标题
	if (to.meta.title) {
		document.title = to.meta.title;
	}
	// 继续跳转
	next();
});

export default router;
