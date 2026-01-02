<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:40
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 11:53:18
 * @Description: 絮语寄情
-->
<template>
	<div class="messages-page">
		<div class="barrage-wall">
			<div 
				v-for="b in barrageList" 
				:key="b.id" 
				class="barrage-item"
				:style="b.style"
			>
				<img :src="b.avatar" class="b-avatar" v-if="b.avatar" />
				<div v-else class="b-avatar-placeholder">
					<User :size="12" />
				</div>
				<span class="b-nickname">{{ b.nickname }}：</span>
				<span class="b-content">{{ b.content }}</span>
			</div>
		</div>

		<div class="main-container">
			<div class="publish-card">
				<h2 class="form-title">絮语寄情</h2>
				
				<div class="form-body">
					<div class="user-row">
						<div class="avatar-box">
							<img v-if="form.avatar" :src="form.avatar" alt="avatar" />
							<div v-else class="default-icon">
								<User :size="28" stroke-width="1.5" />
							</div>
							<div v-if="fetching" class="spinner"></div>
						</div>

						<div class="input-fields">
							<input 
								v-model="form.qq" 
								type="text" 
								placeholder="输入QQ号同步资料" 
								@blur="handleQQBlur"
								maxlength="12"
							/>
							<div class="nickname-preview" :class="{ 'active': form.nickname }">
								{{ fetching ? '正在同步信息...' : (form.nickname || '昵称自动同步') }}
							</div>
						</div>
					</div>

					<textarea 
						v-model="form.content" 
						placeholder="写下你的祝福（200字以内）..." 
						maxlength="200"
					></textarea>
					
					<div class="form-meta">
						<span class="loc-tag">📍 {{ form.location || '获取位置中...' }}</span>
						<span class="count">{{ form.content.length }}/200</span>
					</div>

					<button 
						@click="submitBlessing" 
						class="submit-btn" 
						:disabled="submitting || fetching"
					>
						{{ submitting ? '传递中...' : '寄送祝福' }}
					</button>
				</div>
			</div>

			<div class="blessings-list">
				<div class="divider">
					<span>祝福见证</span>
				</div>

				<TransitionGroup name="stagger">
					<div v-for="item in blessList" :key="item.id" class="list-item">
						<img :src="item.avatar" class="u-avatar" v-if="item.avatar" />
						<div v-else class="u-avatar-placeholder">
							<User :size="20" />
						</div>
						<div class="u-main">
							<div class="u-header">
								<span class="u-name">{{ item.nickname }}</span>
								<span class="u-location">{{ item.location }}</span>
							</div>
							<div class="u-content">{{ item.content }}</div>
							<div class="u-time">{{ item.time }}</div>
						</div>
					</div>
				</TransitionGroup>

				<div v-if="blessList.length === 0" class="empty-text">
					还没有絮语，快来留下第一条吧~
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { User } from 'lucide-vue-next'; // 引入 Lucide 图标
import { getQQInfo } from '@/axios/api'; 

const fetching = ref(false);
const submitting = ref(false);
const barrageList = ref([]);
const barrageTimer = ref(null);

const form = ref({
	qq: '',
	nickname: '',
	avatar: '',
	content: '',
	location: ''
});

const blessList = ref([]);

/**
 * 调用 API 获取数据
 */
const fetchProfileData = async () => {
	if (!/^[1-9][0-9]{4,11}$/.test(form.value.qq)) return false;
	
	fetching.value = true;
	try {
		const res = await getQQInfo(form.value.qq);
		console.log(res);
		if (res.Status) {
			form.value.nickname = res.data.nick;
			form.value.avatar = res.data.avatar;
			if (res.city) form.value.location = res.city;
			console.log(form.value);
			return true;
		}
		return false;
	} catch (err) {
		console.error("同步资料失败", err);
		return false;
	} finally {
		fetching.value = false;
	}
};

const handleQQBlur = () => fetchProfileData();

const submitBlessing = async () => {
	if (!form.value.nickname && form.value.qq) await fetchProfileData();
	if (!form.value.nickname) return alert("请填写正确的QQ号以同步信息");
	if (!form.value.content.trim()) return alert("请写下您的祝福絮语哦~");

	submitting.value = true;
	const newEntry = {
		id: Date.now(),
		nickname: form.value.nickname,
		avatar: form.value.avatar,
		content: form.value.content,
		location: form.value.location,
		time: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
	};

	blessList.value.unshift(newEntry);
	createBarrage(newEntry);
	form.value.content = '';
	submitting.value = false;
};

const createBarrage = (item) => {
    const id = Math.random();
    // 随机高度：保持在 10% - 70% 之间，避免太靠顶或靠底
    const top = Math.floor(Math.random() * 60 + 10) + '%';

    // --- 修改点：增加动画时长 ---
    // 原来是 Math.random() * 5 + 10 (10-15s)
    // 建议改为 Math.random() * 10 + 18 (18-28s)
    const duration = (Math.random() * 10 + 18).toFixed(1) + 's';

    barrageList.value.push({
        ...item,
        id,
        style: {
            top,
            animationDuration: duration,
            // 增加一个随机延迟，让弹幕出现不要太死板
            animationDelay: (Math.random() * 2).toFixed(1) + 's'
        }
    });

    // 清理时间也要相应增长（需大于最长的动画时间）
    setTimeout(() => {
        barrageList.value = barrageList.value.filter(b => b.id !== id);
    }, 30000);
};

onMounted(() => {
	barrageTimer.value = setInterval(() => {
		if (blessList.value.length > 0) {
			const lucky = blessList.value[Math.floor(Math.random() * blessList.value.length)];
			createBarrage(lucky);
		}
	}, 4000);
});

onUnmounted(() => clearInterval(barrageTimer.value));
</script>

<style scoped lang="scss">
.messages-page {
	background-color: #f8fafc;
	color: #334155;

	.barrage-wall {
		height: 260px;
		background: #fff;
		position: relative;
		overflow: hidden;
		border-bottom: 1px solid #f1f5f9;

		.barrage-item {
			position: absolute; left: 100%; display: flex; align-items: center;
			background: rgba(255, 255, 255, 0.95); padding: 6px 14px;
			border-radius: 50px; box-shadow: 0 4px 12px rgba(0,0,0,0.04);
			white-space: nowrap; animation: run linear forwards; z-index: 5;

			.b-avatar, .b-avatar-placeholder { width: 22px; height: 22px; border-radius: 50%; margin-right: 8px; }
			.b-avatar-placeholder { background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #94a3b8; }
			.b-nickname { font-weight: 700; color: #64748b; font-size: 13px; }
			.b-content { font-size: 13px; color: #1e293b; }
		}
	}

	@keyframes run { to { transform: translateX(-300vw); } }

	.main-container {
		max-width: 500px; margin: -100px auto 0; padding: 0 16px 60px; position: relative;

		.publish-card {
			background: #fff; padding: 24px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);

			.form-title { font-size: 1.1rem; font-weight: 800; text-align: center; margin-bottom: 24px; color: #0f172a; }

			.user-row {
				display: flex; align-items: center; gap: 16px; margin-bottom: 20px;
				.avatar-box {
					width: 52px; height: 52px; border-radius: 50%; background: #f1f5f9;
					position: relative; display: flex; align-items: center; justify-content: center;
					img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
					.default-icon { color: #94a3b8; display: flex; align-items: center; justify-content: center; }
					.spinner {
						position: absolute; inset: 0; border: 2px solid #e2e8f0; 
						border-top-color: #334155; border-radius: 50%; animation: spin 0.8s linear infinite;
					}
				}
				.input-fields {
					flex: 1;
					input { 
						width: 100%; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 10px;
						outline: none; background: #f8fafc; font-size: 14px;
						&:focus { border-color: #0f172a; background: #fff; }
					}
					.nickname-preview { font-size: 12px; color: #94a3b8; margin-top: 5px; 
						&.active { color: #475569; font-weight: 600; }
					}
				}
			}

			textarea {
				width: 100%; padding: 14px; border: 1px solid #e2e8f0; border-radius: 12px;
				background: #f8fafc; font-size: 14px; height: 100px; resize: none; outline: none;
				&:focus { background: #fff; border-color: #0f172a; }
			}

			.form-meta { display: flex; justify-content: space-between; padding: 10px 0; font-size: 11px; color: #94a3b8; }

			.submit-btn {
				width: 100%; padding: 14px; background: #0f172a; color: #fff; border: none;
				border-radius: 10px; font-weight: 700; cursor: pointer; transition: 0.3s;
				&:hover { background: #000; }
				&:disabled { background: #cbd5e1; }
			}
		}

		.blessings-list {
			margin-top: 40px;
			.divider {
				display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
				&:before, &:after { content: ""; flex: 1; height: 1px; background: #e2e8f0; }
				span { font-size: 12px; color: #94a3b8; font-weight: 600; }
			}

			.list-item {
				display: flex; gap: 16px; background: #fff; padding: 18px; border-radius: 16px;
				margin-bottom: 12px; border: 1px solid #f8fafc;
				.u-avatar, .u-avatar-placeholder { width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0; }
				.u-avatar-placeholder { background: #f8fafc; display: flex; align-items: center; justify-content: center; color: #cbd5e1; }
				.u-main {
					flex: 1;
					.u-header {
						display: flex; justify-content: space-between; margin-bottom: 4px;
						.u-name { font-weight: 700; color: #1e293b; font-size: 14px; }
						.u-location { font-size: 11px; color: #cbd5e1; }
					}
					.u-content { font-size: 14px; color: #475569; line-height: 1.6; }
					.u-time { font-size: 10px; color: #e2e8f0; margin-top: 8px; }
				}
			}
		}
	}

	.empty-text { text-align: center; color: #cbd5e1; padding: 40px; font-size: 13px; }
}

@keyframes spin { to { transform: rotate(360deg); } }
.stagger-enter-active { transition: all 0.5s ease; }
.stagger-enter-from { opacity: 0; transform: translateY(20px); }
</style>