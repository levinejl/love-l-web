<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-01 13:49:41
 * @Description: 予你朝夕
-->
<template>
	<div class="index-page">
		<div class="page-header">
			<div class="header-avatar">
				<div class="avatar-left">
					<img src="@/assets/index/txj.jpg" alt="">
					<span>TXJ</span>
				</div>
				<div class="avatar-center">
					<img src="@/assets/index/like.svg" alt="">
				</div>
				<div class="avatar-right">
					<img src="@/assets/index/ljp.jpg" alt="">
					<span>LJP</span>
				</div>
			</div>
			<svg class="waves" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 24 150 28" preserveAspectRatio="none" shape-rendering="auto">
				<defs>
					<path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"></path>
				</defs>
				<g class="parallax">
					<g class="wave1"><use xlink:href="#gentle-wave" x="48" y="0" fill="rgba(255,255,255,0.7"></use></g>
					<g class="wave2"><use xlink:href="#gentle-wave" x="48" y="3" fill="rgba(255,255,255,0.5)"></use></g>
					<g class="wave3"><use xlink:href="#gentle-wave" x="48" y="5" fill="rgba(255,255,255,0.3)"></use></g>
					<g class="wave4"><use xlink:href="#gentle-wave" x="48" y="7" fill="#fff"></use></g>
				</g>
			</svg>
		</div>
		<!-- 天气组件 -->
		<WeatherCard />
		<!-- 倒计时组件 -->
		<TimeLoop />
		<!-- 时间轴组件 -->
		<CoolTimeline />
		<!-- 标签云组件 -->
		<TagCloud />
		<!-- 留言板组件 -->
		<MessageBoard />
	</div>
</template>

<script setup>
import TimeLoop from '@/components/TimeLoop.vue'
import CoolTimeline from '@/components/CoolTimeline.vue'
import WeatherCard from '@/components/WeatherCard.vue';
import TagCloud from '@/components/TagCloud.vue';
import MessageBoard from '@/components/MessageBoard.vue';

</script>

<style scoped lang="scss">
.index-page {
	width: 100%;
	overflow: hidden;
	position: relative; // 添加以支持伪元素定位
	background-color: #fff;
    background-image:
        linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px);
    background-size: 45px 45px;
	.page-header {
		height: 550px;
		width: 100%;
		background: url('@/assets/index/bgCover.png') no-repeat center center;
		background-size: cover;
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		position: relative;
		.header-avatar {
			display: grid;
			grid-template-columns: 3fr 4fr 3fr;
			align-items: center;
			justify-content: space-around;
			backdrop-filter: blur(20px);
			-webkit-backdrop-filter: blur(20px);
			background: rgb(207 207 207 / 45%);
			padding: 4rem 5rem 3rem;
			border-radius: 4rem;
			user-select: none;
			justify-items: center;
			width: 50vw;
			margin-top: -40px;
			.avatar-left, .avatar-right {
				display: flex;
				flex-direction: column;
				align-items: center;
				img {
					width: 150px;
					height: 150px;
					border-radius: 50%;
					object-fit: cover;
				}
				span {
					margin-top: 1rem;
					font-size: 1.5rem;
					color: #fff;
					text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
				}
			}
			.avatar-center img {
				width: 7rem;
				height: 7rem;
				border: none;
				animation: heartbeat 1.5s ease-in-out infinite;
			}
		}
		.waves {
			width: 100%;
			height: 15vh;
			min-height: 100px;
			max-height: 150px;
			position: absolute;
			bottom: 0;
			.wave1 {
				animation: wave-flow-1 10s ease-in-out infinite;
			}
			.wave2 {
				animation: wave-flow-2 12s ease-in-out infinite reverse;
			}
			.wave3 {
				animation: wave-flow-3 14s ease-in-out infinite;
			}
			.wave4 {
				animation: wave-flow-4 16s ease-in-out infinite reverse;
			}
		}
	}
}

// 心脏跳动动画：模拟心脏收缩和舒张
@keyframes heartbeat {
	0% {
		transform: scale(0.8);
	}
	50% {
		transform: scale(1.1);
	}
	100% {
		transform: scale(0.8);
	}
}

// 波浪动画：增大动作幅度，每个层独立运动，模拟水波效果
@keyframes wave-flow-1 {
	0% {
		transform: translateX(0);
	}
	50% {
		transform: translateX(60px);
	}
	100% {
		transform: translateX(0);
	}
}

@keyframes wave-flow-2 {
	0% {
		transform: translateX(0);
	}
	50% {
		transform: translateX(-80px);
	}
	100% {
		transform: translateX(0);
	}
}

@keyframes wave-flow-3 {
	0% {
		transform: translateX(0);
	}
	50% {
		transform: translateX(50px);
	}
	100% {
		transform: translateX(0);
	}
}

@keyframes wave-flow-4 {
	0% {
		transform: translateX(0);
	}
	50% {
		transform: translateX(-70px);
	}
	100% {
		transform: translateX(0);
	}
}

// 响应式设计：针对不同屏幕尺寸调整布局
@media (max-width: 1200px) {
	.index-page .page-header .header-avatar {
		width: 70vw;
		padding: 3rem 4rem 2rem;
		grid-template-columns: 2fr 4fr 2fr;
		border-radius: 3rem;
		.avatar-left img, .avatar-right img {
			width: 120px;
			height: 120px;
		}
		.avatar-center img {
			width: 6rem;
			height: 6rem;
		}
	}
}

@media (max-width: 768px) {
	.index-page .page-header {
		height: 350px;
		.header-avatar {
			width: 90vw;
			padding: 2rem 3rem 1rem;
			grid-template-columns: 1fr 2fr 1fr;
			border-radius: 2rem;
			.avatar-left img, .avatar-right img {
				width: 100px;
				height: 100px;
			}
			.avatar-center img {
				width: 5rem;
				height: 5rem;
			}
		}
		.waves {
			height: 10vh;
		}
	}
}

@media (max-width: 480px) {
	.index-page .page-header {
		height: 280px;
		.header-avatar {
			width: 95vw;
			padding: 1.5rem 2rem 1rem;
			grid-template-columns: 1fr 1.5fr 1fr;
			border-radius: 2rem;
			.avatar-left img, .avatar-right img {
				width: 80px;
				height: 80px;
			}
			.avatar-center img {
				width: 4rem;
				height: 4rem;
			}
		}
	}
	.waves {
		height: 8vh;
	}
}
</style>