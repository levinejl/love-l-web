<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 10:14:09
 * @Description: 心动清单
-->
<template>
	<div class="memories-page">
		<div class="header-section">
			<h1 class="page-title">心动清单</h1>
			<p class="page-subtitle">收藏已完成的甜蜜，奔赴未抵达的期许</p>
		</div>

		<div class="list-tabs">
			<button 
				:class="['tab-btn', { active: currentTab === 'completed' }]" 
				@click="currentTab = 'completed'"
			>
				🌟 心动回忆
			</button>
			<button 
				:class="['tab-btn', { active: currentTab === 'todo' }]" 
				@click="currentTab = 'todo'"
			>
				📝 期许清单
			</button>
		</div>

		<div class="filter-bar">
			<span 
				v-for="tag in allTags" 
				:key="tag"
				:class="['filter-tag', { active: activeTag === tag }]"
				@click="activeTag = tag"
			>
				{{ tag }}
			</span>
		</div>

		<div class="list-container">
			<TransitionGroup name="list-fade">
				<div 
					v-for="item in filteredList" 
					:key="item.id" 
					class="memory-card"
					:class="{ 'is-todo': item.status === 'todo' }"
				>
					<div class="badge" v-if="item.status === 'completed'">💖</div>

					<div class="card-image">
						<img :src="item.image" loading="lazy" />
						<div class="tag-overlay">{{ item.category }}</div>
					</div>

					<div class="card-content">
						<h3 class="card-title">{{ item.title }}</h3>
						
						<div class="meta-info">
							<template v-if="item.status === 'completed'">
								<span class="date">{{ item.date }}</span>
								<span class="location">📍 {{ item.location }}</span>
							</template>
							<template v-else>
								<span class="location">📍 计划去：{{ item.location }}</span>
							</template>
							<span class="proposer">🙋‍♂️ {{ item.proposer }} 的提议</span>
						</div>

						<p class="feeling">
							<span class="quote">“</span>{{ item.feeling }}<span class="quote">”</span>
						</p>

						<div class="card-footer">
							<div class="mood-tags">
								<span v-for="m in item.moods" :key="m">#{{ m }}</span>
							</div>
							<div class="rating" v-if="item.status === 'completed' && item.rating">
								<span v-for="i in 5" :key="i" :class="{ filled: i <= item.rating }">❤</span>
							</div>
						</div>
					</div>
				</div>
			</TransitionGroup>
		</div>

		<div v-if="filteredList.length === 0" class="empty-state">
			这里空空的，快去添加新的心动时刻吧 ~
		</div>
	</div>
</template>

<script setup>
import { ref, computed } from 'vue';

const currentTab = ref('completed');
const activeTag = ref('全部');
const allTags = ['全部', '日常细碎', '旅行打卡', '仪式感', '成长陪伴'];

const memories = ref([
	{
		id: 1,
		title: '第一次在海边牵手看日落',
		date: '2025.09.07',
		location: '青岛海边',
		category: '旅行打卡',
		status: 'completed',
		image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=600',
		proposer: '小谭',
		feeling: '海风很凉，但手心的温度烫到心里❤️',
		moods: ['甜蜜', '治愈'],
		rating: 5
	},
	{
		id: 3,
		title: '一起去西藏看纳木错的星空',
		location: '西藏拉萨',
		category: '旅行打卡',
		status: 'todo',
		image: 'https://images.unsplash.com/photo-1544084944-15269ec7b5a0?w=600',
		proposer: '小李',
		feeling: '听说纳木错的星空能看到银河，想和你一起数星星✨',
		moods: ['期待', '向往']
	},
	{
		id: 4,
		title: '一起养一只布偶猫',
		location: '未来的家',
		category: '日常细碎',
		status: 'todo',
		image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600',
		proposer: '小谭',
		feeling: '连名字都想好了，就叫“糯米”。',
		moods: ['期待', '温馨']
	}
]);

const filteredList = computed(() => {
	let list = memories.value.filter(m => m.status === currentTab.value);
	if (activeTag.value !== '全部') {
		list = list.filter(m => m.category === activeTag.value);
	}
	return list;
});
</script>

<style scoped lang="scss">
.memories-page {
	min-height: 100vh;
	background-color: #fdfafb;
	padding: 40px 20px;

	.header-section {
		text-align: center; margin-bottom: 40px;
		.page-title { font-size: 28px; font-weight: 800; color: #333; margin-bottom: 10px; }
		.page-subtitle { font-size: 14px; color: #999; }
	}

	.list-tabs {
		display: flex; gap: 12px; justify-content: center; margin-bottom: 30px;
		.tab-btn {
			padding: 12px 24px; border: none; background: #fff; color: #888;
			border-radius: 16px; cursor: pointer; font-weight: 600;
			transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
			box-shadow: 0 4px 15px rgba(0,0,0,0.03);
			&.active { background: #ff748c; color: #fff; transform: translateY(-2px); }
		}
	}

	.filter-bar {
		display: flex; gap: 8px; justify-content: center; margin-bottom: 30px; flex-wrap: wrap;
		.filter-tag {
			padding: 6px 16px; background: #fff; border: 1px solid #f0f0f0;
			color: #666; border-radius: 20px; font-size: 12px; cursor: pointer;
			&.active { background: #fff1f3; color: #ff748c; border-color: #ffb6c1; }
		}
	}

	.list-container {
		max-width: 1100px; margin: 0 auto;
		display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 25px;
	}

	.memory-card {
		background: #fff; border-radius: 24px; overflow: hidden;
		position: relative; transition: all 0.4s ease;
		box-shadow: 0 10px 30px rgba(0,0,0,0.04);

		&:hover { transform: translateY(-8px); box-shadow: 0 15px 40px rgba(255, 116, 140, 0.15); }

		.badge { position: absolute; top: 15px; left: 15px; z-index: 2; font-size: 22px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2)); }

		.card-image {
			height: 200px; position: relative; overflow: hidden;
			img { width: 100%; height: 100%; object-fit: cover; transition: 0.5s; }
			.tag-overlay {
				position: absolute; bottom: 12px; right: 12px;
				background: rgba(255, 255, 255, 0.9); color: #ff748c;
				font-size: 11px; padding: 4px 10px; border-radius: 8px; font-weight: 800;
			}
		}

		.card-content {
			padding: 24px;
			.card-title { font-size: 18px; margin-bottom: 12px; color: #2c3e50; font-weight: 700; }
			
			.meta-info {
				display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px;
				font-size: 12px; color: #a0aec0;
			}

			.feeling {
				background: #fffafa; padding: 14px; border-radius: 16px; border-left: 3px solid #ffb6c1;
				font-size: 13px; color: #4a5568; margin-bottom: 18px; line-height: 1.6; font-style: italic;
				.quote { color: #ff748c; font-size: 18px; font-family: serif; line-height: 0; }
			}

			.card-footer {
				display: flex; justify-content: space-between; align-items: center;
				.mood-tags { display: flex; gap: 8px; font-size: 11px; color: #ff748c; opacity: 0.7; }
				.rating { color: #edf2f7; font-size: 14px; .filled { color: #ff748c; } }
			}
		}
	}

	/* 待完成卡片特殊处理 */
	.is-todo {
		border: 2px dashed #ffe4e8; background: #fffdfd;
		.card-image img { filter: contrast(0.8) brightness(1.1); }
		.card-title { color: #718096; }
		.feeling { background: #fdfdfd; border-left-color: #edf2f7; }
	}

	.empty-state { text-align: center; padding: 80px 0; color: #cbd5e0; font-size: 14px; letter-spacing: 1px; }
}

/* 响应式适配 */
@media (max-width: 600px) {
	.memories-page { padding: 30px 15px; }
	.list-container { grid-template-columns: 1fr; }
	.list-tabs { width: 100%; .tab-btn { flex: 1; padding: 12px 10px; font-size: 13px; } }
}

.list-fade-enter-active, .list-fade-leave-active { transition: all 0.5s ease; }
.list-fade-enter-from, .list-fade-leave-to { opacity: 0; transform: translateY(20px); }
</style>
