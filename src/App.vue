<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 10:12:16
 * @Description: 页面主框架
-->
<template>
	<div class="app-box">
		<header :class="{ open: isMenuOpen }">
			<a href="#" class="logo">{{ activeSubtitle }}</a>

			<div class="group">
				<ul class="navigation">
					<li v-for="item in menuItems" :key="item.name" :class="{ active: activeItem === item.name }">
						<router-link :to="item.path">{{ item.name }}</router-link>
					</li>
				</ul>

				<div class="menu-toggle" @click="toggleMenu" :class="{ open: isMenuOpen }">
					<span></span>
					<span></span>
					<span></span>
				</div>
			</div>
		</header>

		<!-- 路由视图 -->
		<router-view />
		<!-- 鼠标特效 -->
		<MagicCursor />
		<!-- 音乐播放器 -->
		<MusicPlayer />
		<!-- 页脚 -->
		<TheFooter />
	</div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import MagicCursor from '@/components/MagicCursor.vue';
import MusicPlayer from '@/components/MusicPlayer.vue';
import TheFooter from '@/components/TheFooter.vue';

// 控制菜单的开关状态
const isMenuOpen = ref(false);

// 切换菜单
const toggleMenu = () => {
	isMenuOpen.value = !isMenuOpen.value;
};

// 获取当前路由
const route = useRoute();

// 菜单项数据
const menuItems = [
	{ name: "予你朝夕", subtitle: "朝暮与共 岁岁年年", path: "/" },
	// { name: "时光碎片", subtitle: "捡拾细碎的温柔", path: "/moments" },
	{ name: "步履山河", subtitle: "步履所至 皆是温柔", path: "/footprints" },
	{ name: "光影之间", subtitle: "帧帧皆是满心欢喜", path: "/gallery" },
	{ name: "心动清单", subtitle: "落笔皆是心动时分", path: "/memories" },
	{ name: "絮语寄情", subtitle: "软语寄情 予你温柔", path: "/messages" },
	{ name: "我们俩", subtitle: "岁岁年年 只我们俩", path: "/our-story" },
];

// 计算当前活跃的菜单项
const activeItem = computed(() => {
	return menuItems.find(item => item.path === route.path)?.name || "";
});

// 计算当前活跃的subtitle（用作logo）
const activeSubtitle = computed(() => {
	return menuItems.find(item => item.path === route.path)?.subtitle || "Logo";
});

</script>

<style lang="scss" scoped>
.app-box {
	position: relative;
	width: 100%;
    height: 100vh;
	overflow-y: auto;
    overflow-x: hidden;
	min-width: 380px;
	min-height: 100vh;
	background-color: #f9f9f9;
	header {
		top: 0;
		left: 0;
		width: 100%;
		height: 80px;
		background-color: #fff;
		padding: 20px 40px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-shadow: 0 15px 15px rgba(0, 0, 0, 0.05);
		z-index: 1000;
		position: relative;
		.logo {
			color: #333;
			text-decoration: none;
			font-size: 1.5em;
			font-weight: 700;
			text-transform: uppercase;
			letter-spacing: 0.1em;
		}
		.group {
			display: flex;
			align-items: center;
		}
		ul {
			position: relative;
			display: flex;
			li {
				list-style: none;
				position: relative;
				a {
					position: relative;
					text-decoration: none;
					font-size: 1em;
					color: #333;
					text-transform: uppercase;
					letter-spacing: 0.2em;
					padding: 10px 15px;
					border-radius: 5px 5px 0 0;
					transition: all 0.3s ease;
					&::before {
						content: "";
						position: absolute;
						bottom: -2px;
						width: 100%;
						height: 2px;
						background-color: #333;
						transform: scale(0);
						transition: transform 0.5s ease-in-out;
						transform-origin: center;
						left: 0;
					}
					&:hover::before {
						transform: scale(1);
						transform-origin: center;
					}
					&:hover {
						background-color: rgba(0, 0, 0, 0.05);
					}
				}
				// 菜单选中样式优化
				&.active a {
					color: #007bff;
					background-color: rgba(0, 123, 255, 0.1);
					&::before {
						background-color: #007bff;
						transform: scale(1);
					}
				}
			}
		}
		.menu-toggle {
			display: none; // 桌面端隐藏
			position: relative;
			width: 30px;
			height: 30px;
			cursor: pointer;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			z-index: 10;
			transition: all 0.3s ease;
			span {
				display: block;
				width: 100%;
				height: 3px;
				background-color: #333;
				transition: all 0.3s ease;
				transform-origin: center;
				margin: 3px;
			}
			// 关闭按钮动画 (X 形)
			&.open {
				span:nth-child(1) {
					transform: rotate(45deg) translate(0, 0);
				}
				span:nth-child(2) {
					opacity: 0;
					margin: -6px;
				}
				span:nth-child(3) {
					transform: rotate(-45deg) translate(0, 0);
				}
			}
		}
		// 响应式部分
		@media (max-width: 1080px) {
			.menu-toggle {
				display: flex; // 移动端显示
			}
			// 默认隐藏导航
			.navigation {
				position: absolute;
				opacity: 0;
				visibility: hidden;
				left: 100%;
				transition: all 0.3s ease;
				top: 80px;
				width: 100%;
				background-color: #fff;
				box-shadow: 0 5px 10px rgba(0, 0, 0, 0.1);
			}
			// 当菜单打开时
			&.open {
				.navigation {
					opacity: 1;
					visibility: visible;
					left: 0;
					display: flex;
					flex-direction: column;
					height: calc(100vh - 80px);
					padding: 10px;
					border-top: 1px solid rgba(0, 0, 0, 0.05);
					li {
						width: 100%;
						a {
							font-size: 1.25em;
							display: block;
							padding: 15px 20px;
							margin-bottom: 10px;
							border-radius: 5px;
							// 移动端鼠标划过背景色变化 (触摸设备可用)
							&:hover,
							&:active {
								background-color: rgba(0, 0, 0, 0.05);
							}
						}
						// 菜单选中样式
						&.active a {
							color: #007bff;
							background-color: rgba(0, 123, 255, 0.1);
						}
					}
				}
			}
		}
	}
	@media (max-width: 1080px) {
		header {
			padding: 10px 20px;
		}
	}
}
</style>
