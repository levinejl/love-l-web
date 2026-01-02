<template>
	<div class="message-board-container">
		<!-- 发布区 -->
		<div class="publish-box">
			<textarea
				v-model="newMsg"
				maxlength="100"
				placeholder="既然来了，就留下点什么吧..."
				:class="{ 'error-border': hasBadWords }"
			/>

			<div class="input-footer">
				<div class="status-info">
					<span v-if="hasBadWords" class="error-msg">
						⚠️ 内容包含不当词汇，请修改后再发
					</span>
					<span v-else class="count">
						{{ newMsg.length }}/100
					</span>
				</div>

				<button
					@click="handleSubmit"
					:disabled="!newMsg.trim() || hasBadWords"
				>
					发布留言
				</button>
			</div>
		</div>

		<!-- 留言列表 -->
		<div class="message-list">
			<TransitionGroup name="stagger">
				<div
					v-for="(item, index) in messageList"
					:key="item.id"
					class="message-card"
					:style="{ backgroundColor: getBgColor(index) }"
				>
					<div class="card-content">
						{{ item.content }}
					</div>

					<div class="card-meta">
						<span class="city">📍 {{ item.city }}</span>
						<span class="time">{{ item.time }}</span>
					</div>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script setup>
import { ref, computed } from "vue";

/* ========================
   状态
======================== */
const newMsg = ref("");

const messageList = ref([
	{
		id: 1,
		content: "白色网格背景配上卡片设计，看起来很舒服。",
		time: "15:30",
		city: "江夏区",
	},
	{
		id: 2,
		content: "这个留言板的动效很克制，很耐看。",
		time: "14:20",
		city: "武汉",
	},
	{
		id: 3,
		content: "如果这是情侣站的话，我觉得非常合适。",
		time: "昨天",
		city: "北京",
	},
]);

/* ========================
   敏感词库（前端兜底）
======================== */
const forbiddenWords = [
	// 通用辱骂
	"垃圾","废物","傻子","蠢货","白痴","智障",
	"神经病","有病","脑残","脑子进水",
	"滚开","去死","恶心","恶臭",

	// 中文脏话
	"他妈的","妈的","尼玛","操你","我操","草你",
	"傻逼","煞笔","沙比","装逼",

	// 缩写 / 拼音
	"sb","s b","s-b",
	"nc","n c",
	"cnm","c n m",
	"tm","t m",
	"wdnmd","nmsl",

	// 英文
	"fuck","shit","bitch","asshole",
	"idiot","stupid","trash"
];

/* ========================
   工具函数
======================== */
const normalizeText = (text) =>
	text
		.toLowerCase()
		.replace(/[\s\-_]/g, "");

const escapeHtml = (str) =>
	str.replace(/[&<>"']/g, (s) =>
		({
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		}[s])
	);

const formatTime = (date = new Date()) =>
	`${date.getHours().toString().padStart(2, "0")}:${date
		.getMinutes()
		.toString()
		.padStart(2, "0")}`;

/* ========================
   敏感词检测（computed）
======================== */
const hasBadWords = computed(() => {
	if (!newMsg.value) return false;
	const normalized = normalizeText(newMsg.value);
	return forbiddenWords.some((word) =>
		normalized.includes(normalizeText(word))
	);
});

/* ========================
   提交逻辑
======================== */
const handleSubmit = () => {
	if (!newMsg.value.trim() || hasBadWords.value) return;

	messageList.value.unshift({
		id: Date.now(),
		content: escapeHtml(newMsg.value.trim()),
		time: formatTime(),
		city: "江夏区", // 可替换为定位结果
	});

	newMsg.value = "";
};

/* ========================
   样式辅助
======================== */
const colors = ["#ffffff", "#f8fafc", "#f1f5f9"];
const getBgColor = (i) => colors[i % colors.length];
</script>

<style scoped lang="scss">
.message-board-container {
	max-width: 800px;
	margin: 0 auto;
	padding: 20px;
	font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 发布框 */
.publish-box {
	background: #fff;
	border-radius: 24px;
	padding: 24px;
	margin-bottom: 40px;
	border: 1px solid #f0f0f0;
	box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04);

	textarea {
		width: 100%;
		height: 100px;
		border: none;
		resize: none;
		outline: none;
		font-size: 16px;
		color: #333;
		background: transparent;

		&::placeholder {
			color: #cbd5e1;
		}
	}

	.error-border {
		color: #ef4444;
	}

	.input-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 20px;
		padding-top: 15px;
		border-top: 1px solid #f8fafc;

		.status-info {
			font-size: 13px;

			.count {
				color: #94a3b8;
			}

			.error-msg {
				color: #ef4444;
				font-weight: 500;
			}
		}

		button {
			background: #000;
			color: #fff;
			border: none;
			padding: 10px 24px;
			border-radius: 14px;
			font-weight: 600;
			cursor: pointer;
			transition: all 0.2s ease;

			&:disabled {
				background: #e2e8f0;
				cursor: not-allowed;
			}

			&:hover:not(:disabled) {
				transform: translateY(-2px);
				box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
			}
		}
	}
}

/* 留言列表 */
.message-list {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.message-card {
	padding: 24px;
	border-radius: 20px;
	border: 1px solid #f1f5f9;
	transition: transform 0.3s ease;

	&:hover {
		transform: translateX(5px);
	}

	.card-content {
		font-size: 16px;
		line-height: 1.6;
		color: #1e293b;
		margin-bottom: 12px;
		word-break: break-all;
	}

	.card-meta {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		color: #94a3b8;
	}
}

/* 动画 */
.stagger-enter-active,
.stagger-leave-active {
	transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.stagger-enter-from {
	opacity: 0;
	transform: translateY(20px);
}

.stagger-leave-to {
	opacity: 0;
	transform: translateY(-10px);
}

/* 移动端 */
@media (max-width: 600px) {
	.publish-box {
		padding: 16px;
	}
	.message-card {
		padding: 18px;
	}
}
</style>
