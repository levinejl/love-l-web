<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 08:58:49
 * @Description: 光影之间
-->
<template>
	<div class="gallery-page">
		<Transition name="fade">
			<div v-if="!isAuthorized" class="auth-overlay">
				<div class="auth-card">
					<div class="auth-icon">🔒</div>
					<h3>访问受限</h3>
					<div class="input-group">
						<input 
							v-model="passwordInput" 
							type="password" 
							placeholder="请输入访问密码" 
							@keyup.enter="handleAuth"
						/>
						<button @click="handleAuth">验证</button>
					</div>
					<p v-if="authError" class="error-msg">密码不正确，请重试</p>
				</div>
			</div>
		</Transition>

		<div :class="['main-content', { 'is-blurred': !isAuthorized }]">
			<div class="header-section">
				<h1 class="title">光影之间</h1>
			</div>

			<div class="gallery-container">
				<div v-for="(tagGroups, month) in nestedPhotos" :key="month" class="month-block">
					<div class="month-sticky-header">
						<span class="month-text">{{ month }}</span>
					</div>

					<div v-for="(group, tag) in tagGroups" :key="tag" class="tag-group">
						<div class="tag-header">
							<span class="tag-name">{{ tag }}</span>
							<span class="count">{{ group.length }}</span>
						</div>

						<div class="photo-grid">
							<div 
								v-for="photo in group" 
								:key="photo.id" 
								class="photo-item"
								@click="openPreview(photo)"
							>
								<img :src="photo.url" loading="lazy" />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<Transition name="fade">
			<div v-if="previewIndex !== -1" class="preview-modal" @click="closePreview">
				<button class="close-top-btn" @click.stop="closePreview">✕</button>
				
				<div class="modal-content" @click.stop>
					<img :src="currentPreviewPhoto.url" class="main-img" />
					
					<div class="bottom-controls">
						<button class="control-btn" @click.stop="prevPhoto">上一张</button>
						<div class="counter">{{ previewIndex + 1 }} / {{ photos.length }}</div>
						<button class="control-btn" @click.stop="nextPhoto">下一张</button>
					</div>
				</div>
			</div>
		</Transition>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const CORRECT_PASSWORD = 'yourpassword'; 
const isAuthorized = ref(false);
const passwordInput = ref('');
const authError = ref(false);

const handleAuth = () => {
	if (passwordInput.value === CORRECT_PASSWORD) {
		isAuthorized.value = true;
		localStorage.setItem('gallery_access_token', 'true');
	} else {
		authError.value = true;
	}
};

const photos = ref([
	{ id: 1, date: '2025-05-25', tag: '武汉', url: 'https://images.unsplash.com/photo-1547984609-44d4764b2afe?w=1200' },
	{ id: 2, date: '2025-05-20', tag: '武汉', url: 'https://images.unsplash.com/photo-1596117431111-78977921c451?w=1200' },
	{ id: 3, date: '2025-05-15', tag: '宜昌', url: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=1200' },
	{ id: 4, date: '2025-05-10', tag: '宜昌', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200' },
	{ id: 5, date: '2025-04-05', tag: '广州', url: 'https://images.unsplash.com/photo-1543097692-fa13c6cd8595?w=1200' },
	{ id: 6, date: '2025-04-01', tag: '广州', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200' },
]);

const previewIndex = ref(-1);
const nestedPhotos = computed(() => {
	const result = {};
	photos.value.forEach(p => {
		const m = p.date.substring(0, 7).replace('-', '年') + '月';
		if (!result[m]) result[m] = {};
		if (!result[m][p.tag]) result[m][p.tag] = [];
		result[m][p.tag].push(p);
	});
	return result;
});

const currentPreviewPhoto = computed(() => photos.value[previewIndex.value]);

const openPreview = (p) => {
	previewIndex.value = photos.value.findIndex(x => x.id === p.id);
	document.body.style.overflow = 'hidden';
};

const closePreview = () => {
	previewIndex.value = -1;
	document.body.style.overflow = '';
};

const nextPhoto = () => { previewIndex.value = (previewIndex.value + 1) % photos.value.length; };
const prevPhoto = () => { previewIndex.value = (previewIndex.value - 1 + photos.value.length) % photos.value.length; };

const handleKeyDown = (e) => {
	if (previewIndex.value === -1) return;
	if (e.key === 'ArrowRight') nextPhoto();
	if (e.key === 'ArrowLeft') prevPhoto();
	if (e.key === 'Escape') closePreview();
};

onMounted(() => {
	window.addEventListener('keydown', handleKeyDown);
	if (localStorage.getItem('gallery_access_token') === 'true') isAuthorized.value = true;
});
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown));
</script>

<style scoped lang="scss">
.gallery-page {
	position: relative; min-height: 100vh; background: #fff;
	/* 访问验证 */
	.auth-overlay {
		position: absolute; inset: 0; z-index: 100;
		background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(25px);
		display: flex; justify-content: center; padding-top: 15vh;
		.auth-card {
			background: #fff; padding: 40px; border-radius: 24px; text-align: center;
			box-shadow: 0 20px 60px rgba(0,0,0,0.08); width: 320px; height: fit-content;
			.auth-icon { font-size: 32px; margin-bottom: 15px; }
			h3 { font-size: 18px; margin-bottom: 25px; color: #1a1a1a; }
			.input-group {
				display: flex; flex-direction: column; gap: 10px;
				input { padding: 12px; border: 1px solid #eee; border-radius: 12px; text-align: center; outline: none; transition: 0.3s; &:focus { border-color: #000; } }
				button { background: #000; color: #fff; border: none; padding: 12px; border-radius: 12px; cursor: pointer; font-weight: 600; }
			}
			.error-msg { color: #ff4d4f; font-size: 12px; margin-top: 12px; }
		}
	}
	.main-content {
		transition: filter 0.5s ease;
		&.is-blurred { filter: blur(30px); pointer-events: none; }
		.header-section {
			max-width: 1200px; margin: 0 auto;
			padding: 60px 40px 30px; // 增加了左右间距
			.title { font-size: 28px; font-weight: 900; }
		}
	}
	/* 容器限制，防止贴边 */
	.gallery-container {
		max-width: 1200px; // 限制最大宽度
		margin: 0 auto;
		padding: 0 40px 60px; // 增加侧边距，不贴边

		.month-block {
			margin-bottom: 20px;
			.month-sticky-header {
				position: sticky; top: 0; z-index: 10;
				background: rgba(255,255,255,0.9); backdrop-filter: blur(10px);
				padding: 20px 0;
				.month-text { font-size: 20px; font-weight: 800; border-left: 4px solid #000; padding-left: 12px; }
			}
		}
		.tag-group {
			margin-bottom: 30px;
			.tag-header {
				padding: 10px 0; display: flex; align-items: center; gap: 8px;
				.tag-name { font-size: 13px; font-weight: 700; color: #999; text-transform: uppercase; letter-spacing: 1px; }
				.count { font-size: 11px; color: #ccc; }
			}
		}
	}
	/* 紧凑相册布局 */
	.photo-grid {
		display: grid;
		grid-template-columns: repeat(6, 1fr); // PC端 6 列
		gap: 4px;
		.photo-item {
			aspect-ratio: 1 / 1; overflow: hidden; cursor: pointer; background: #f0f0f0;
			img { width: 100%; height: 100%; object-fit: cover; transition: 0.3s; }
			&:hover img { opacity: 0.85; }
		}
	}
	/* 预览模态框优化 */
	.preview-modal {
		position: fixed; inset: 0; z-index: 2000;
		background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(15px);
		display: flex; align-items: center; justify-content: center;

		.close-top-btn {
			position: absolute; top: 30px; right: 30px; z-index: 2100;
			background: rgba(255,255,255,0.1); border: none; color: #fff;
			width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
		}
		.modal-content {
			width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
			.main-img {
				// 核心修改：PC 端不撑满全屏
				max-width: 75%;
				max-height: 70vh;
				object-fit: contain;
				box-shadow: 0 30px 60px rgba(0,0,0,0.5);
				// border: 4px solid rgba(255,255,255,0.05);
			}
			.bottom-controls {
				position: absolute; bottom: 40px; width: 100%; max-width: 360px;
				display: flex; align-items: center; justify-content: space-between; padding: 0 20px;
				.control-btn { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 10px 20px; border-radius: 12px; font-size: 13px; cursor: pointer; &:hover { background: rgba(255,255,255,0.2); } }
				.counter { color: rgba(255,255,255,0.4); font-size: 12px; letter-spacing: 2px; }
			}
		}
	}
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
/* 移动端特殊适配 */
@media (max-width: 768px) {
	.gallery-container {
		padding: 0 20px 40px!important; // 手机端边距缩小
		.month-block .month-sticky-header { padding: 15px 5px; .month-text { font-size: 18px; } }
	}
	.photo-grid {
		grid-template-columns: repeat(4, 1fr) !important; // 手机端 4 列
		gap: 2px !important;
	}
	.preview-modal .modal-content .main-img {
		max-width: 95%!important; // 手机端预览尽量占满
		max-height: 80vh!important;
		border: none;
	}
}
</style>
