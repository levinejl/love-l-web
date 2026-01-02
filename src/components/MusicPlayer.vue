<template>
	<div class="music-wrapper" @mouseenter="isHover = true" @mouseleave="handleMouseLeave">
		<div
			class="glass-container"
			:class="{
				'is-hover': isHover,
				'is-expanded': viewMode !== 'none',
			}"
		>
			<div class="album-side">
				<div class="disc" :class="{ rotating: isPlaying }">
					<img :src="currentTrack.cover" alt="cover" />
					<div class="disc-dot"></div>
				</div>
			</div>

			<div class="content-side">
				<div class="track-meta" v-if="!isHover && viewMode === 'none'">
					<div class="name">{{ currentTrack.name }}</div>
					<div class="artist">{{ currentTrack.artist }}</div>
				</div>

				<div class="inner-view list-view" v-if="viewMode === 'list'">
					<div class="scroll-area">
						<div v-for="(item, index) in playlist" :key="index" class="list-item" :class="{ active: currentIndex === index }" @click="playSelected(index)">
							<span class="num">{{ (index + 1).toString().padStart(2, "0") }}</span>
							<span class="text">{{ item.name }}</span>
						</div>
					</div>
				</div>

				<div class="inner-view lrc-view" v-if="viewMode === 'lrc'" ref="lrcScrollRef">
					<div class="lrc-content">
						<p v-for="(line, index) in parsedLyrics" :key="index" :class="{ active: currentLineIndex === index }">
							{{ line.text }}
						</p>
					</div>
				</div>

				<Transition name="fade">
					<div class="control-bar" v-if="isHover">
						<div class="btn-group">
							<ListMusic class="icon-btn" :size="16" @click="toggleView('list')" :class="{ active: viewMode === 'list' }" />
							<SkipBack class="icon-btn" :size="18" @click="prevTrack" />

							<div class="play-main" @click="togglePlay">
								<component :is="isPlaying ? Pause : Play" :size="18" fill="currentColor" />
							</div>

							<SkipForward class="icon-btn" :size="18" @click="nextTrack" />
							<Languages class="icon-btn" :size="16" @click="toggleView('lrc')" :class="{ active: viewMode === 'lrc' }" />
						</div>

						<div class="mini-progress-wrap" v-if="viewMode !== 'none'" @click="seek">
							<div class="progress-bg">
								<div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
							</div>
						</div>
					</div>
				</Transition>
			</div>
		</div>

		<audio ref="audioRef" :src="currentTrack.url" @timeupdate="onTimeUpdate" @loadedmetadata="onLoadedMetadata" @ended="nextTrack"></audio>
	</div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { Play, Pause, SkipForward, SkipBack, ListMusic, Languages } from "lucide-vue-next";

// 歌曲数据配置
const playlist = [
	{ name: "Free Loop", artist: "Daniel Powter", url: "/mp3/Free Loop-Daniel Powter.mp3", lrc: "/mp3/Free Loop-Daniel Powter.lrc", cover: "/mp3/Free Loop-Daniel Powter.jpg" },
	{ name: "告白气球", artist: "周杰伦", url: "/mp3/告白气球-周杰伦.mp3", lrc: "/mp3/告白气球-周杰伦.lrc", cover: "/mp3/告白气球-周杰伦.jpg" },
	{ name: "Try", artist: "Colbie Caillat", url: "/mp3/Try-Colbie Caillat.mp3", lrc: "/mp3/Try-Colbie Caillat.lrc", cover: "/mp3/Free Loop-Daniel Powter.jpg" },
	{ name: "因为爱情", artist: "陈奕迅&王菲", url: "/mp3/因为爱情-陈奕迅&王菲.mp3", lrc: "/mp3/因为爱情-陈奕迅&王菲.lrc", cover: "/mp3/因为爱情-陈奕迅&王菲.jpg" },
	{ name: "Faded", artist: "Alan Walker", url: "/mp3/Faded-Alan Walker.mp3", lrc: "/mp3/Faded-Alan Walker.lrc", cover: "/mp3/Faded-Alan Walker.jpg" },
	{ name: "春娇与志明", artist: "街道办GDC&欧阳耀莹", url: "/mp3/春娇与志明-街道办GDC&欧阳耀莹.mp3", lrc: "/mp3/春娇与志明-街道办GDC&欧阳耀莹.lrc", cover: "/mp3/春娇与志明-街道办GDC&欧阳耀莹.jpg" },
	{ name: "Go Solo", artist: "Zwette&Tom Rosenthal", url: "/mp3/Go Solo-Zwette&Tom Rosenthal.mp3", lrc: "/mp3/Go Solo-Zwette&Tom Rosenthal.lrc", cover: "/mp3/Free Loop-Daniel Powter.jpg" },
	{ name: "是什么让我遇见这样的你", artist: "白安", url: "/mp3/是什么让我遇见这样的你-白安.mp3", lrc: "/mp3/是什么让我遇见这样的你-白安.lrc", cover: "/mp3/是什么让我遇见这样的你-白安.jpg" },
	{ name: "Love Story", artist: "Taylor Swift", url: "/mp3/Love Story-Taylor Swift.mp3", lrc: "/mp3/Love Story-Taylor Swift.lrc", cover: "/mp3/Free Loop-Daniel Powter.jpg" },
	{ name: "暖暖(香皂泡版)", artist: "香皂泡", url: "/mp3/暖暖(香皂泡版)-香皂泡.mp3", lrc: "/mp3/暖暖(香皂泡版)-香皂泡.lrc", cover: "/mp3/暖暖(香皂泡版)-香皂泡.jpg" },
	{ name: "Until You", artist: "Shayne Ward", url: "/mp3/Until You-Shayne Ward.mp3", lrc: "/mp3/Until You-Shayne Ward.lrc", cover: "/mp3/Until You-Shayne Ward.jpg" },
	{ name: "爱丫爱丫", artist: "BY2", url: "/mp3/爱丫爱丫-BY2.mp3", lrc: "/mp3/爱丫爱丫-BY2.lrc", cover: "/mp3/爱丫爱丫-BY2.jpg" },
	{ name: "金玉良缘", artist: "付雪", url: "/mp3/金玉良缘-付雪.mp3", lrc: "/mp3/金玉良缘-付雪.lrc", cover: "/mp3/金玉良缘-付雪.jpg" },
	{ name: "陪我长大", artist: "段奥娟", url: "/mp3/陪我长大-段奥娟.mp3", lrc: "/mp3/陪我长大-段奥娟.lrc", cover: "/mp3/陪我长大-段奥娟.jpg" }
];

const currentIndex = ref(0);
const isPlaying = ref(false);
const isHover = ref(false);
const viewMode = ref("none");
const currentTime = ref(0);
const duration = ref(0);
const lrcRaw = ref("");
const audioRef = ref(null);
const lrcScrollRef = ref(null);

const currentTrack = computed(() => playlist[currentIndex.value]);
const progressPercent = computed(() => (currentTime.value / duration.value) * 100 || 0);

// 解析歌词
watch(
	currentIndex,
	async () => {
		try {
			const res = await fetch(currentTrack.value.lrc);
			lrcRaw.value = await res.text();
		} catch (e) {
			lrcRaw.value = "[00:00.00]未找到歌词";
		}
	},
	{ immediate: true }
);

const parsedLyrics = computed(() => {
	return lrcRaw.value
		.split("\n")
		.map(line => {
			const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
			return match ? { time: parseInt(match[1]) * 60 + parseFloat(match[2]), text: match[3].trim() } : null;
		})
		.filter(l => l && l.text);
});

const currentLineIndex = computed(() => parsedLyrics.value.findLastIndex(l => currentTime.value >= l.time));

// 歌词滚动
watch(currentLineIndex, newIdx => {
	if (viewMode.value === "lrc" && lrcScrollRef.value) {
		nextTick(() => {
			const container = lrcScrollRef.value;
			const activeLine = container.querySelectorAll("p")[newIdx];
			if (activeLine) {
				const pos = activeLine.offsetTop - container.clientHeight / 2 + activeLine.clientHeight / 2;
				container.scrollTo({ top: pos, behavior: "smooth" });
			}
		});
	}
});

// 方法
const toggleView = mode => (viewMode.value = viewMode.value === mode ? "none" : mode);
const handleMouseLeave = () => {
	isHover.value = false;
	viewMode.value = "none";
};
const togglePlay = () => {
	isPlaying.value ? audioRef.value.pause() : audioRef.value.play();
	isPlaying.value = !isPlaying.value;
};
const playSelected = i => {
	currentIndex.value = i;
	isPlaying.value = false;
	nextTick(() => {
		audioRef.value.play();
		isPlaying.value = true;
		viewMode.value = "none";
	});
};
const nextTrack = () => playSelected((currentIndex.value + 1) % playlist.length);
const prevTrack = () => playSelected((currentIndex.value - 1 + playlist.length) % playlist.length);
const onTimeUpdate = () => {
	currentTime.value = audioRef.value.currentTime;
};
const onLoadedMetadata = () => {
	duration.value = audioRef.value.duration;
};
const seek = e => {
	const rect = e.currentTarget.getBoundingClientRect();
	audioRef.value.currentTime = ((e.clientX - rect.left) / rect.width) * duration.value;
};
</script>

<style scoped lang="scss">
.music-wrapper {
	position: fixed;
	left: 30px;
	bottom: 30px;
	z-index: 9999;
}

.glass-container {
	display: flex;
	align-items: center;
	width: 180px;
	height: 66px;
	background: rgba(207, 207, 207, 0.45);
	backdrop-filter: blur(20px);
	-webkit-backdrop-filter: blur(20px);
	border-radius: 33px;
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
	transition: all 0.5s cubic-bezier(0.19, 1, 0.22, 1);
	overflow: hidden;
	padding: 7px;

	&.is-hover {
		width: 380px;
	}
	&.is-expanded {
		height: 200px;
		border-radius: 24px;
		align-items: flex-end;
	}
}

.album-side {
	flex-shrink: 0;
	.disc {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		background: #222;
		padding: 3px;
		position: relative;
		img {
			width: 100%;
			height: 100%;
			border-radius: 50%;
			object-fit: cover;
		}
		&.rotating {
			animation: disc-rotate 12s linear infinite;
		}
		.disc-dot {
			position: absolute;
			top: 50%;
			left: 50%;
			width: 10px;
			height: 10px;
			background: #fff;
			border-radius: 50%;
			transform: translate(-50%, -50%);
			border: 3px solid #222;
		}
	}
}

.content-side {
	flex: 1;
	margin-left: 15px;
	height: 100%;
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: center;

	.track-meta {
		animation: fadeIn 0.4s ease;
		.name {
			font-size: 14px;
			font-weight: bold;
			color: #333;
		}
		.artist {
			font-size: 11px;
			color: #888;
		}
	}
}

.inner-view {
	width: 100%;
	height: 120px;
	margin-bottom: 55px;
	overflow-y: auto;
	scroll-behavior: smooth;
	&::-webkit-scrollbar {
		width: 0;
	}

	&.list-view .list-item {
		padding: 8px 0;
		font-size: 12px;
		color: #555;
		cursor: pointer;
		display: flex;
		.num {
			width: 25px;
			opacity: 0.4;
		}
		&:hover {
			color: #6c5ce7;
		}
		&.active {
			color: #6c5ce7;
			font-weight: bold;
		}
	}

	&.lrc-view {
		text-align: center;
		mask-image: linear-gradient(to bottom, transparent, #000 20%, #000 80%, transparent);
		.lrc-content {
			padding: 50px 0;
		}
		p {
			font-size: 13px;
			margin: 12px 0;
			opacity: 0.25;
			transition: 0.4s;
			&.active {
				opacity: 1;
				color: #6c5ce7;
				transform: scale(1.1);
				font-weight: bold;
			}
		}
	}
}

.control-bar {
	position: absolute;
	bottom: 8px;
	left: 0;
	width: 100%;
	padding-right: 15px;

	.btn-group {
		display: flex;
		align-items: center;
		justify-content: space-between;
		.icon-btn {
			color: #888;
			cursor: pointer;
			&:hover,
			&.active {
				color: #6c5ce7;
			}
		}
		.play-main {
			width: 32px;
			height: 32px;
			background: #6c5ce7;
			border-radius: 50%;
			color: #fff;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
			box-shadow: 0 4px 10px rgba(108, 92, 231, 0.2);
		}
	}

	.mini-progress-wrap {
		margin-top: 10px;
		cursor: pointer;
		.progress-bg {
			height: 2px;
			background: rgba(0, 0, 0, 0.05);
			border-radius: 1px;
		}
		.progress-fill {
			height: 100%;
			background: #6c5ce7;
		}
	}
}

@keyframes disc-rotate {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateX(10px);
	}
	to {
		opacity: 1;
		transform: translateX(0);
	}
}
.fade-enter-active {
	transition: opacity 0.3s ease;
}
.fade-enter-from {
	opacity: 0;
}
</style>
