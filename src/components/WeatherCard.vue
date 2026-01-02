<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-01 11:10:19
 * @Description: 天气组件
-->
<template>
    <div class="weather-container">
        <div class="weather-content-wrapper">
            <div class="main-weather-card" :class="{ 'is-skeleton': !weatherData }">
                <div class="floating-icon">
                    <amap-weather-icons 
                        v-if="weatherData"
                        size="160" 
                        :icon="weatherData.today.dayweather"
                    ></amap-weather-icons>
                    <div v-else class="skeleton-circle"></div>
                </div>

                <div class="info-layout">
                    <template v-if="weatherData">
                        <div class="location-group" @click="init">
                            <h2 class="city-name">{{ weatherData.city }}</h2>
                            <p class="weather-desc">{{ weatherData.today.dayweather }}</p>
                        </div>
                        <div class="details-row">
                            <div class="detail-item">
                                <span class="icon">🌡️</span>
                                <span class="val">{{ weatherData.today.nighttemp }}° / {{ weatherData.today.daytemp }}°</span>
                            </div>
                            <div class="detail-item">
                                <span class="icon">💧</span>
                                <span class="val">{{ weatherData.today.nightpower }}%</span>
                            </div>
                        </div>
                    </template>
                    <div v-else class="skeleton-text-wrap">
                        <div class="sk-line title"></div>
                        <div class="sk-line desc"></div>
                    </div>
                </div>

                <div class="temp-display-group">
                    <div class="update-time-tag" v-if="weatherData">
                        <span class="time-text">{{ weatherData.reporttime.split(' ')[1].slice(0, 5) }} 更新</span>
                    </div>
                    <h1 class="current-temp" v-if="weatherData">
                        {{ weatherData.today.daytemp }}<span class="degree-mark">°</span>
                    </h1>
                    <div v-else class="sk-line temp"></div>
                </div>
            </div>

            <div class="forecast-panel" :class="{ 'is-skeleton': !weatherData }">
                <template v-if="weatherData">
                    <div class="forecast-item" v-for="(item, index) in forecastList" :key="index">
                        <div class="f-icon">
                            <amap-weather-icons size="48" :icon="item.dayweather"></amap-weather-icons>
                        </div>
                        <div class="f-info">
                            <span class="f-date">{{ item.date.slice(5).replace('-', '/') }}</span>
                            <span class="f-week">{{ item.weekText }}</span>
                        </div>
                        <div class="f-temp-range">{{ item.nighttemp }}~{{ item.daytemp }}°</div>
                    </div>
                </template>
                <div v-else class="forecast-item" v-for="i in 3" :key="i">
                    <div class="skeleton-circle sm"></div>
                    <div class="sk-line micro"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { getIpLocation, getWeatherForecast } from '@/axios/api';
import "amap-weather-icons";

const weatherData = ref(null);
const DEFAULT_ADCODE = '420115';

const fetchWeatherData = async (adcode) => {
    try {
        const res = await getWeatherForecast(adcode);
        const data = res.data || res;
        if (data.status === '1' && data.forecasts?.length > 0) {
            const forecast = data.forecasts[0];
            weatherData.value = {
                city: forecast.city,
                reporttime: forecast.reporttime,
                today: forecast.casts[0],
                casts: forecast.casts
            };
        }
    } catch (e) {
        console.error("Fetch Error:", e);
    }
};

const init = async () => {
    // 1. 先渲染默认值
    await fetchWeatherData(DEFAULT_ADCODE);
    
    // 2. 尝试获取精确定位
    try {
        const locRes = await getIpLocation();
        const adcode = locRes.data?.adcode;
        if (adcode && adcode !== DEFAULT_ADCODE) {
            await fetchWeatherData(adcode);
        }
    } catch (e) {
        console.warn("Location precision failed, keeping default.");
    }
};

const forecastList = computed(() => {
    if (!weatherData.value) return [];
    const weekMap = { '1': '周一', '2': '周二', '3': '周三', '4': '周四', '5': '周五', '6': '周六', '7': '周日' };
    return weatherData.value.casts.slice(1, 4).map(item => ({
        ...item,
        weekText: weekMap[item.week]
    }));
});

onMounted(init);
</script>

<style scoped lang="scss">
.weather-container {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 40px 16px;
    box-sizing: border-box;
}

.weather-content-wrapper {
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 900px;
    position: relative;
    transition: all 0.4s ease;
}

.main-weather-card {
    flex: 0 0 460px;
    height: 240px;
    background: #fff;
    border-radius: 32px;
    padding: 30px 40px 30px 100px;
    display: flex;
    justify-content: space-between;
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.05);
    position: relative;
    z-index: 2;
    box-sizing: border-box;

    .floating-icon {
        position: absolute;
        left: -50px;
        top: 50%;
        transform: translateY(-50%);
        filter: drop-shadow(0 10px 20px rgba(0,0,0,0.08));
        z-index: 3;
    }
}

.info-layout {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 16px;
    .city-name { font-size: 32px; margin: 0; color: #2c3e50; cursor: pointer; }
    .weather-desc { font-size: 18px; color: #7f8c8d; margin: 4px 0 0; }
    .details-row {
        display: flex; gap: 16px;
        .detail-item { 
            display: flex; align-items: center; gap: 6px; font-size: 14px; color: #95a5a6; 
            .icon { filter: grayscale(1); opacity: 0.6; }
        }
    }
}

.temp-display-group {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: space-between;
    .update-time-tag {
        background: #f8f9fa; padding: 4px 12px; border-radius: 12px;
        .time-text { font-size: 12px; color: #bdc3c7; }
    }
    .current-temp {
        font-size: 72px; font-weight: 300; margin: 0; color: #2c3e50;
        .degree-mark { font-size: 32px; color: #dcdde1; vertical-align: top; }
    }
}

.forecast-panel {
    flex: 1;
    background: rgba(255, 255, 255, 0.7);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.05);
    backdrop-filter: blur(20px);
    height: 200px;
    margin-left: -40px;
    padding: 20px 20px 20px 60px;
    border-radius: 0 32px 32px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;

    .forecast-item {
        display: flex; flex-direction: column; align-items: center; gap: 10px; flex: 1;
        .f-info { text-align: center; .f-date { display: block; font-size: 11px; color: #bdc3c7; } .f-week { font-size: 13px; color: #7f8c8d; } }
        .f-temp-range { font-size: 13px; font-weight: 600; color: #2c3e50; background: #f1f2f6; padding: 2px 8px; border-radius: 8px; }
    }
}

/* --- 移动端核心适配 --- */
@media (max-width: 768px) {
    .weather-content-wrapper {
        flex-direction: column; // 垂直排列
    }

    .main-weather-card {
        flex: none;
        width: 100%;
        height: auto;
        padding: 60px 24px 24px; // 顶部留空给图标
        border-radius: 24px;
        text-align: center;
        flex-direction: column;
        align-items: center;

        .floating-icon {
            top: 0;
            left: 50%;
            transform: translate(-50%, -40%); // 图标悬浮在顶部中心
            :deep(svg), :deep(img) { width: 120px; height: 120px; }
        }

        .info-layout {
            margin-top: 10px;
            align-items: center;
            .city-name { font-size: 28px; }
            .details-row { margin-bottom: 10px; }
        }

        .temp-display-group {
            align-items: center;
            .current-temp { font-size: 64px; line-height: 1; }
            .update-time-tag { margin-top: 10px; }
        }
    }

    .forecast-panel {
        width: 90%; // 略窄于主卡片，形成层级感
        margin-left: 0;
        margin-top: -20px; // 向上微移，与主卡片融合
        padding: 40px 20px 20px;
        height: auto;
        border-radius: 0 0 24px 24px;
        background: rgba(255, 255, 255, 0.5);
        z-index: 1;
    }
}

/* 骨架屏动画 */
.is-skeleton {
    .skeleton-circle { width: 120px; height: 120px; background: #f2f2f2; border-radius: 50%; &.sm { width: 40px; height: 40px; } }
    .sk-line { background: #f2f2f2; border-radius: 4px; animation: pulse 1.5s infinite; }
    .sk-line.title { width: 100px; height: 28px; margin: 0 auto; }
    .sk-line.desc { width: 60px; height: 18px; margin: 8px auto; }
    .sk-line.temp { width: 80px; height: 60px; }
    .sk-line.micro { width: 40px; height: 12px; }
}

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
}
</style>