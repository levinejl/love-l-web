<template>
	<div class="tag-cloud-container" ref="containerRef" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave">
		<div v-for="(tag, index) in tags" :key="index" class="tag-item" :style="tag.style">
			{{ tag.text }}
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, reactive } from "vue";

const props = defineProps({
	tagList: {
		type: Array,
		default: () => [
			"心动", "偏爱", "温柔", "欢喜", "奔赴", "相守", "钟情", "心安", "羁绊", "双向奔赴", "步履山河", "羊城相见", "海边晚风",
			"昆明暖阳", "街头初遇", "山顶星河", "城市漫游", "山野漫步", "旅途相伴", "晚风告白", "烟火日常", "清晨粥香", "深夜热汤",
			"并肩散步", "偷藏温柔", "细碎美好", "厨房烟火", "睡前絮语", "小确幸", "甜份超标", "红本为契", "婚纱定格", "周年欢喜",
			"生辰喜乐", "岁月为契", "星河见证", "告白时刻", "官宣心动", "余生漫漫", "与你同行", "温柔宇宙", "慢煮时光", "来日方长",
			"温柔序章", "岁岁年年", "光阴成诗","满心欢喜", "眉眼温柔", "心头温热", "晚风温柔", "甜意漫溢", "心安归处", "怦然心动",
			"温柔沦陷","落日与你", "晚风与诗", "星光落肩", "烟火共赏", "奶茶分你", "牵手散步", "拥抱取暖", "情书予你","三餐四季",
			"四季予你", "人间烟火", "日子很甜", "琐碎浪漫", "日常心动", "晨起暮落", "食味相依","共赴朝夕", "温柔奔赴", "山河共赴",
			"人间值得", "岁岁安澜", "温软余生","耳旁软语", "掌心温度", "并肩看海", "轻语呢喃"
		],
	},
	radius: { type: Number, default: 200 }, // 球体半径
});

const containerRef = ref(null);
const tags = reactive([]);
const speed = reactive({ x: 0.003, y: 0.003 }); // 初始旋转速度
const currentRotation = reactive({ x: 0, y: 0 });

// 鲜艳的颜色池
const colors = ["#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#eccc68", "#70a1ff", "#ff6b81", "#5352ed"];

// 初始化标签坐标
const initTags = () => {
	const len = props.tagList.length;
	props.tagList.forEach((text, i) => {
		// 使用斐波那契螺旋算法均匀分布点
		const phi = Math.acos(-1 + (2 * i + 1) / len);
		const theta = Math.sqrt(len * Math.PI) * phi;

		tags.push({
			text,
			x: props.radius * Math.cos(theta) * Math.sin(phi),
			y: props.radius * Math.sin(theta) * Math.sin(phi),
			z: props.radius * Math.cos(phi),
			style: {
				color: colors[i % colors.length], // 循环取鲜艳颜色
			},
		});
	});
};

// 旋转计算逻辑
const rotate = () => {
	// 根据鼠标位置或默认速度计算旋转角度
	const cx = Math.cos(speed.x);
	const sx = Math.sin(speed.x);
	const cy = Math.cos(speed.y);
	const sy = Math.sin(speed.y);

	tags.forEach(tag => {
		// 绕 X 轴旋转
		const y1 = tag.y * cx - tag.z * sx;
		const z1 = tag.y * sx + tag.z * cx;
		// 绕 Y 轴旋转
		const x2 = tag.x * cy + z1 * sy;
		const z2 = z1 * cy - tag.x * sy;

		tag.x = x2;
		tag.y = y1;
		tag.z = z2;

		// 计算缩放和透明度（近大远小，近亮远暗）
		const alpha = (z2 + props.radius) / (2 * props.radius); // 0~1
		const scale = 0.8 + alpha * 0.7; // 缩放范围 0.8~1.5

		tag.style = {
			...tag.style,
			transform: `translate3d(${tag.x}px, ${tag.y}px, ${z2}px) scale(${scale})`,
			opacity: alpha + 0.3,
			zIndex: Math.floor(z2 + props.radius),
			filter: `blur(${(1 - alpha) * 2}px)`, // 远处轻微模糊增加深度感
		};
	});
};

// 鼠标交互控制
const handleMouseMove = e => {
	if (!containerRef.value) return;
	const rect = containerRef.value.getBoundingClientRect();
	const centerX = rect.left + rect.width / 2;
	const centerY = rect.top + rect.height / 2;
	// 计算鼠标偏移量来改变旋转速度
	speed.y = (e.clientX - centerX) * 0.0001;
	speed.x = (centerY - e.clientY) * 0.0001;
};

const handleMouseLeave = () => {
	// 恢复默认缓慢旋转
	speed.x = 0.003;
	speed.y = 0.003;
};

let timer = null;
const animate = () => {
	rotate();
	timer = requestAnimationFrame(animate);
};

onMounted(() => {
	initTags();
	animate();
});

onUnmounted(() => {
	cancelAnimationFrame(timer);
});
</script>

<style scoped lang="scss">
.tag-cloud-container {
	width: 100%;
	height: 500px;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	perspective: 1000px; // 视距，增加3D感
	overflow: hidden;
	/* 假设外部已经有网格背景，这里保持透明 */
	background: transparent;

	.tag-item {
		position: absolute;
		font-weight: bold;
		font-size: 14px;
		white-space: nowrap;
		cursor: pointer;
		transition: color 0.3s;
		user-select: none;
		text-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);

		&:hover {
			color: #000 !important;
			text-shadow: 0 0 15px currentColor;
		}
	}
}
</style>
