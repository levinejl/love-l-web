<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-01 11:10:19
 * @Description: 倒计时组件
-->
<template>
	<div class="index-container">
		<div class="gallery-wrapper">
			<div class="gallery" ref="galleryRef">
				<div v-for="(item, index) in [...processedEvents, ...processedEvents]" :key="item.id + '-' + index" class="card-item">
					<div class="card-content" :style="{ '--theme-color': item.color }">
						<div class="top-bar"></div>

						<div class="card-header">
							<div class="title-group">
								<h2 class="card-title">{{ item.title }}</h2>
								<div class="sub-info">
									<span v-if="item.constellation" class="constellation-tag">
										{{ item.constellation }}
									</span>
									<span v-if="item.isLunar" class="lunar-tag">农历</span>
								</div>
							</div>
							<span class="card-tag">{{ getTagText(item.tag) }}</span>
						</div>

						<div class="card-body">
							<div class="days-display">
								<span class="number">{{ item.countdown.days }}</span>
								<span class="unit">天</span>
							</div>

							<div class="time-sub">
								<div class="time-box">
									<span class="val">{{ padZero(item.countdown.hours) }}</span>
									<span class="lab">时</span>
								</div>
								<div class="time-box">
									<span class="val">{{ padZero(item.countdown.minutes) }}</span>
									<span class="lab">分</span>
								</div>
								<div class="time-box pulse">
									<span class="val">{{ padZero(item.countdown.seconds) }}</span>
									<span class="lab">秒</span>
								</div>
							</div>
						</div>

						<div class="card-footer">
							<div class="date-info">
								<p class="target-date">{{ item.targetLabel }}: {{ item.targetDesc }}</p>
								<p v-if="item.ageTip" class="extra-tip">{{ item.ageTip }}</p>
							</div>
							<div class="warm-tip">
								{{ item.warmText }}
							</div>
						</div>
					</div>
					<img class="card-icon" :src="'/src/assets/index/' + item.tag + '.png'" alt="">
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import solarLunar from "solarlunar";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const galleryRef = ref(null);
let ctx;
let timer = null;
const tick = ref(Date.now());

// --- 真实数据配置 (加入了每张卡片不一样的文案) ---
const rawData = [
	{
		id: 1, title: "念爱纪恋日", date: "2025-05-25", type: "next_event", tag: "Love", color: "#fd79a8", isLunar: false,
		customWarmText: "我们的故事，才刚刚开始 ❤️"
	}, {
		id: 2, title: "结婚纪念日", date: "2025-10-28", type: "next_event", tag: "Wedding", color: "#ff7675", isLunar: false,
		customWarmText: "执子之手，与子偕老 ✨"
	}, {
		id: 3, title: "小李的生日", date: "2005-02-22", type: "next_event", tag: "Birthday", color: "#a29bfe", isLunar: true,
		customWarmText: "岁岁常欢愉，年年皆胜意 🎈"
	}, {
		id: 4, title: "小谭的生日", date: "1998-03-13", type: "next_event", tag: "Birthday", color: "#74b9ff", isLunar: true,
		customWarmText: "愿你眼中总有光芒，活成想要的模样 🎂"
	}, {
		id: 5, title: "小李的退休", date: "2005-03-31", type: "retirement", retireAge: 55, tag: "Retire", color: "#ffeaa7", isLunar: false,
		customWarmText: "前半生忙碌，后半生只想和你虚度时光 ☕"
	}, {
		id: 6, title: "小谭的退休", date: "1998-04-09", type: "retirement", retireAge: 60, tag: "Retire", color: "#55efc4", isLunar: false,
		customWarmText: "告别职场江湖，去拥抱山川湖海 🌿"
	}, {
		id: 7, title: "小李的妈妈", date: "1983-10-05", type: "next_event", tag: "Birthday", color: "#fab1a0", isLunar: true,
		customWarmText: "愿岁月温柔待你，平安喜乐常伴 🧓"
	}, {
		id: 8, title: "小谭的妈妈", date: "1969-09-29", type: "next_event", tag: "Birthday", color: "#e17055", isLunar: true,
		customWarmText: "三餐四季皆顺遂，岁岁年年皆安康 🌸"
	}, {
		id: 9, title: "小李的爸爸", date: "1982-07-21", type: "next_event", tag: "Birthday", color: "#0984e3", isLunar: true,
		customWarmText: "愿硬朗如初，自在如风，岁岁无忧 👨"
	}, {
		id: 10, title: "小谭的爸爸", date: "1965-07-25", type: "next_event", tag: "Birthday", color: "#2d3436", isLunar: true,
		customWarmText: "半生风雨皆从容，余生安康皆欢喜 🥂"
	}, {
		id: 11, title: "妹妹", date: "2007-10-11", type: "next_event", tag: "Birthday", color: "#fdcb6e", isLunar: true,
		customWarmText: "少女的征途是星辰大海 ✨"
	}, {
		id: 12, title: "姐姐", date: "1991-08-25", type: "next_event", tag: "Birthday", color: "#e84393", isLunar: true,
		customWarmText: "愿你永远耀眼，永远温柔美好 💖"
	}, {
		id: 13, title: "弟弟", date: "2009-12-09", type: "next_event", tag: "Birthday", color: "#00b894", isLunar: true,
		customWarmText: "少年意气风发，未来万丈光芒 🌟"
	}, {
		id: 14, title: "小崔崔", date: "2012-09-08", type: "next_event", tag: "Birthday", color: "#74b9ff", isLunar: true,
		customWarmText: "童趣满溢，快乐长大，岁岁可爱 🎈"
	},
];

const padZero = num => String(num).padStart(2, "0");
const formatDate = date => `${date.getFullYear()}年${padZero(date.getMonth() + 1)}月${padZero(date.getDate())}日`;

const getTagText = tag => {
	const map = { Love: "相守", Wedding: "纪念", Birthday: "生辰", Retire: "向往" };
	return map[tag] || tag;
};

// 星座计算
const getConstellation = (y, m, d, isLunar) => {
	let solar = { cMonth: m, cDay: d };
	if (isLunar) solar = solarLunar.lunar2solar(y, m, d);
	const s = "魔羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手魔羯";
	const arr = [20, 19, 21, 21, 21, 22, 23, 23, 23, 23, 22, 22];
	return s.substr(solar.cMonth * 2 - (solar.cDay < arr[solar.cMonth - 1] ? 2 : 0), 2) + "座";
};

// 核心计算逻辑
const processedEvents = computed(() => {
	const now = new Date(tick.value);
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

	return rawData.map(item => {
		let targetDate;
		let targetLabel = "目标日期";
		let ageTip = "";
		const [y, m, d] = item.date.split("-").map(Number);

		// 计算目标日期
		if (item.type === "next_event") {
			if (item.isLunar) {
				let solar = solarLunar.lunar2solar(today.getFullYear(), m, d);
				targetDate = new Date(solar.cYear, solar.cMonth - 1, solar.cDay);
				if (targetDate < today) {
					solar = solarLunar.lunar2solar(today.getFullYear() + 1, m, d);
					targetDate = new Date(solar.cYear, solar.cMonth - 1, solar.cDay);
				}
				targetLabel = "下次农历生日";
			} else {
				targetDate = new Date(today.getFullYear(), m - 1, d);
				if (targetDate < today) targetDate.setFullYear(today.getFullYear() + 1);
				targetLabel = item.tag === "Birthday" ? "下次生日" : "下次纪念日";
			}
			if (item.tag === "Birthday") {
				ageTip = `届时将满 ${targetDate.getFullYear() - y} 岁`;
			} else if (item.tag === "Wedding") {
				const daysMarried = Math.floor((now - new Date(y, m - 1, d)) / (1000 * 60 * 60 * 24));
				ageTip = `已经结婚 ${daysMarried} 天`;
			} else if (item.tag === "Love") {
				const daysTogether = Math.floor((now - new Date(y, m - 1, d)) / (1000 * 60 * 60 * 24));
				ageTip = `已经在一起 ${daysTogether} 天`;
			}
		} else if (item.type === "retirement") {
			targetDate = new Date(y + item.retireAge, m - 1, d);
			targetLabel = "预计退休";
			ageTip = `退休年龄: ${item.retireAge} 岁`;
		}

		const diffMs = item.type === "together" ? now - targetDate : targetDate - now;
		const ms = Math.max(0, diffMs);

		return {
			...item,
			countdown: {
				days: Math.floor(ms / (1000 * 60 * 60 * 24)),
				hours: Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
				minutes: Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60)),
				seconds: Math.floor((ms % (1000 * 60)) / 1000),
			},
			targetLabel,
			targetDesc: formatDate(targetDate),
			ageTip,
			warmText: item.customWarmText, // 使用每项独立的文案
			constellation: item.tag === "Birthday" ? getConstellation(y, m, d, item.isLunar) : null,
		};
	});
});

// GSAP 控制
const initGSAP = () => {
	if (ctx) ctx.revert();
	const container = galleryRef.value;
	if (!container) return;
	const cards = gsap.utils.toArray(".card-item", container);
	const loopWidth = container.scrollWidth / 2;

	ctx = gsap.context(() => {
		gsap.to(cards, {
			x: "-=" + loopWidth,
			duration: 100,
			repeat: -1,
			ease: "none",
			modifiers: { x: gsap.utils.unitize(x => parseFloat(x) % -loopWidth) },
		});
	}, container);
};

onMounted(() => {
	timer = setInterval(() => {
		tick.value = Date.now();
	}, 1000);
	nextTick(() => {
		initGSAP();
		window.addEventListener("resize", initGSAP);
	});
});

onUnmounted(() => {
	if (ctx) ctx.revert();
	clearInterval(timer);
	window.removeEventListener("resize", initGSAP);
});
</script>

<style scoped lang="scss">
.index-container {
	overflow-x: hidden;
	display: flex;
	align-items: center;
	width: 100%;
	margin: 40px 0;
	.gallery {
		display: flex;
		flex-wrap: nowrap;
		padding: 20px 0;
	}

	.card-item {
		width: clamp(300px, 32vw, 420px);
		flex-shrink: 0;
		padding: 0 15px;
		position: relative;
		.card-icon {
			position: absolute;
			width: 130px;
			z-index: 99;
			bottom: 15px;
			right: 15px;
			opacity: 0.2;
		}

		.card-content {
			--theme-color: #ff7675;
			background: #fff;
			border-radius: 30px;
			padding: clamp(24px, 5%, 40px);
			height: clamp(400px, 55vh, 480px);
			display: flex;
			flex-direction: column;
			position: relative;
			overflow: hidden;
			box-shadow: 0 20px 40px rgba(0, 0, 0, 0.04);

			.top-bar {
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				height: 10px;
				background-color: var(--theme-color);
			}
		}

		.card-header {
			display: flex;
			justify-content: space-between;
			margin-top: 10px;
			.card-title {
				font-size: 1.5rem;
				font-weight: 800;
				color: #2d3436;
			}
			.sub-info {
				display: flex;
				gap: 5px;
				margin-top: 4px;
				.constellation-tag,
				.lunar-tag {
					font-size: 0.7rem;
					padding: 2px 8px;
					border-radius: 6px;
					background: #f5f5f5;
					color: #999;
				}
				.lunar-tag {
					color: #ff7875;
					background: #fff1f0;
				}
			}
			.card-tag {
				height: 28px;
				line-height: 28px;
				padding: 0 12px;
				font-size: 0.7rem;
				font-weight: 900;
				border-radius: 14px;
				background: var(--theme-color);
				color: #fff;
			}
		}

		.card-body {
			flex: 1;
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			.days-display {
				.number {
					font-size: clamp(4.5rem, 7vw, 6.5rem);
					font-weight: 900;
					color: #2d3436;
					letter-spacing: -3px;
				}
				.unit {
					font-size: 1.1rem;
					color: #ccc;
					margin-left: 5px;
				}
			}
			.time-sub {
				display: flex;
				gap: 10px;
				.time-box {
					display: flex;
					align-items: baseline;
					background: rgba(0, 0, 0, 0.03);
					padding: 5px 12px;
					border-radius: 12px;
					.val {
						font-size: 1.2rem;
						font-weight: 800;
						color: var(--theme-color);
						font-family: monospace;
					}
					.lab {
						font-size: 0.7rem;
						margin-left: 3px;
						color: #999;
					}
				}
			}
		}

		.card-footer {
			border-top: 1px dashed #eee;
			padding-top: 15px;
			.target-date {
				font-size: 0.85rem;
				color: #636e72;
				font-weight: 700;
				margin: 0;
			}
			.extra-tip {
				font-size: 0.75rem;
				color: var(--theme-color);
				margin: 4px 0 10px 0;
				font-weight: 800;
			}
			.warm-tip {
				font-size: 0.85rem;
				color: #b2bec3;
				font-style: italic;
				overflow: hidden;
				text-overflow: ellipsis;
				display: -webkit-box;
				-webkit-line-clamp: 2;
				line-clamp: 2;
				-webkit-box-orient: vertical;
			}
		}
	}
}

.pulse {
	animation: pulse 1s ease-in-out infinite;
}
@keyframes pulse {
	50% {
		opacity: 0.7;
	}
}
@media (max-width: 600px) {
	.card-item {
		width: 88vw;
	}
}
</style>