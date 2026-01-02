<!--
 * @Author: TanXJ
 * @Date: 2025-12-30 15:22:35
 * @LastEditors: TanXJ
 * @LastEditTime: 2026-01-02 09:59:53
 * @Description: 步履山河
-->
<template>
	<div class="footprints-page">
		<div ref="mapContainer" class="page-map"></div>

		<div class="list-section">
			<div class="list-header">
				<div class="title-row">
					<h2 class="title">我们的足迹</h2>
					<div class="total-badge">{{ footprintList.length }}</div>
				</div>
				<div class="subtitle">共同点亮的城市足迹</div>
			</div>

			<div class="list-content">
				<div v-for="(group, month) in groupedFootprints" :key="month" class="month-group">
					<div class="month-title">{{ month }}</div>
					<div v-for="city in group" :key="city.adcode" class="city-card" :class="{ 'is-active': activeCityCode === city.adcode }" @click="focusAndHighlight(city)">
						<div class="card-inner">
							<div class="card-img" :style="{ backgroundImage: `url(${city.img})` }"></div>
							<div class="card-info">
								<div class="city-name">{{ city.name }}</div>
								<div class="city-date">{{ city.date }} 点亮</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { load } from "@amap/amap-jsapi-loader";
import { ref, onMounted, reactive, computed } from "vue";

const mapContainer = ref(null);
const mapInstance = ref(null);
const AMapObj = ref(null);
const infoWindow = ref(null);
const activeCityCode = ref(null);

const mapApiKey = {
	securityJsCode: "f6fc27ce0e1f4ebb90fa61e94295b458",
	key: "0539104d353342940da25b25e3a42bcd",
};

const footprintList = ref([
	{ name: "武汉市", adcode: "420100", date: "2025-05-25", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "广州市", adcode: "440100", date: "2026-06-07", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "宜昌市", adcode: "420500", date: "2025-07-22", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "汕头市", adcode: "440500", date: "2025-09-07", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "汕尾市", adcode: "441500", date: "2025-10-08", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "凉山彝族自治州", adcode: "513400", date: "2025-11-03", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
	{ name: "昆明市", adcode: "530100", date: "2025-11-16", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300" },
]);

const groupedFootprints = computed(() => {
	const groups = {};
	footprintList.value.forEach(item => {
		const month = item.date.substring(0, 7).replace(".", "年") + "月";
		if (!groups[month]) groups[month] = [];
		groups[month].push(item);
	});
	return groups;
});

onMounted(() => {
	initMapView();
});

const initMapView = async () => {
	try {
		window._AMapSecurityConfig = { securityJsCode: mapApiKey.securityJsCode };
		const AMap = await load({
			key: mapApiKey.key,
			version: "2.0",
			plugins: ["AMap.GeoJSON", "AMap.InfoWindow"],
		});

		AMapObj.value = AMap;
		infoWindow.value = new AMap.InfoWindow({ offset: new AMap.Pixel(0, -15), isCustom: true });

		mapInstance.value = new AMap.Map(mapContainer.value, {
			zoom: 4.5,
			center: [106.400102, 38.682973],
			mapStyle: "amap://styles/f0b2bcaee4a0721efcf5b96dd0bb753d",
			// features: ["bg", "border"],
			resizeEnable: true,
		});

		footprintList.value.forEach(city => loadCityGeoJSON(city));
	} catch (error) {
		console.error(error);
	}
};

const loadCityGeoJSON = async city => {
	const url = `https://geo.datav.aliyun.com/areas_v3/bound/${city.adcode}.json`;
	try {
		const response = await fetch(url);
		const data = await response.json();
		const geojson = new AMapObj.value.GeoJSON({
			geoJSON: data,
			getPolygon: (geojson, lnglats) => {
				const polygon = new AMapObj.value.Polygon({
					path: lnglats,
					fillColor: "#38bdf8",
					fillOpacity: 0.45,
					strokeColor: "#0ea5e9",
					strokeWeight: 1.5,
					map: mapInstance.value,
				});
				polygon.on("click", e => openInfoWindow(city, e.lnglat));
				return polygon;
			},
		});
		mapInstance.value.add(geojson);
	} catch (e) {
		console.error(e);
	}
};

const openInfoWindow = (city, lnglat) => {
    activeCityCode.value = city.adcode;
    const content = `
    <div class="light-popup">
      <div class="popup-top" style="background-image: url(${city.img})"></div>
      <div class="popup-body">
        <div class="popup-title">${city.name}</div>
        <div class="popup-date">${city.date} 点亮</div>
      </div>
    </div>
  `;
    infoWindow.value.setContent(content);
    
    // 如果 focusAndHighlight 传入了 lnglat，则使用它；否则尝试从 mapInstance 获取中心
    const position = lnglat || mapInstance.value.getCenter();
    infoWindow.value.open(mapInstance.value, position);
};

/**
 * 列表联动：定位并高亮
 * 修改点：确保在地图飞行动画完成后再触发弹窗
 */
const focusAndHighlight = city => {
    // 1. 设置当前激活状态
    activeCityCode.value = city.adcode;

    // 2. 使用 setCity 进行定位
    // 第一个参数是 adcode，第二个参数是动画结束后的 callback
    mapInstance.value.setCity(city.adcode, () => {
        setTimeout(() => {
            // 获取当前地图中心点（即 city 中心），在该位置打开弹窗
            const currentCenter = mapInstance.value.getCenter();
            openInfoWindow(city, currentCenter);
        }, 1500); 
    });
};
</script>

<style scoped lang="scss">
.footprints-page {
	width: 100%;
	height: calc(100vh - 80px);
	display: flex;
	flex-direction: row; // 默认 PC 端横向布局
	overflow: hidden;
	background: #fff;

	.page-map {
		flex: 1;
		height: 100%;
	}

	.list-section {
		width: 360px;
		height: 100%;
		background: rgba(255, 255, 255, 0.95);
		display: flex;
		flex-direction: column;
		border-left: 1px solid #f1f5f9;
		z-index: 10;

		.list-header {
			padding: 30px 24px 20px;
			.title-row {
				display: flex;
				align-items: center;
				gap: 10px;
				.title {
					color: #1e293b;
					font-size: 22px;
					margin: 0;
					font-weight: 800;
				}
				.total-badge {
					background: #38bdf8;
					color: #fff;
					padding: 1px 8px;
					border-radius: 20px;
					font-size: 12px;
				}
			}
			.subtitle {
				color: #94a3b8;
				font-size: 13px;
				margin-top: 6px;
			}
		}

		.list-content {
			flex: 1;
			overflow-y: auto;
			padding: 0 16px 20px;
			.month-title {
				color: #1e293b;
				font-size: 14px;
				font-weight: 700;
				margin: 20px 0 12px 8px;
			}

			.city-card {
				margin-bottom: 12px;
				cursor: pointer;
				&.is-active .card-inner {
					border-color: #38bdf8;
					background: #f0f9ff;
				}
				.card-inner {
					display: flex;
					gap: 12px;
					background: #fff;
					border-radius: 12px;
					overflow: hidden;
					border: 1px solid #f1f5f9;
					transition: all 0.3s;
					.card-img {
						width: 110px;
						height: 75px;
						background-size: cover;
						background-position: center;
						flex-shrink: 0;
					}
					.card-info {
						flex: 1;
						display: flex;
						flex-direction: column;
						justify-content: center;
						.city-name {
							color: #1e293b;
							font-weight: 700;
							font-size: 16px;
							margin-bottom: 4px;
						}
						.city-date {
							color: #94a3b8;
							font-size: 11px;
						}
					}
				}
			}
		}
	}

	/* --- 移动端适配：上下布局 --- */
	@media (max-width: 768px) {
		flex-direction: column; // 核心：改为垂直排列

		.page-map {
			flex: none;
			height: 45%; // 地图占上半部
			width: 100%;
		}

		.list-section {
			width: 100%;
			height: 55%; // 列表占下半部
			border-left: none;
			border-top: 1px solid #f1f5f9;

			.list-header {
				padding: 15px 20px 10px;
				.title {
					font-size: 18px;
				}
			}

			.list-content {
				.city-card .card-inner .card-img {
					width: 90px;
					height: 65px; // 移动端图片缩小一点
				}
			}
		}
	}
}

/* 弹窗样式保持不变 */
:deep(.light-popup) {
	background: #fff;
	border-radius: 15px;
	overflow: hidden;
	width: 200px;
	box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
	border: 1px solid rgba(0, 0, 0, 0.05);
	.popup-top {
		width: 100%;
		height: 100px;
		background-size: cover;
		background-position: center;
	}
	.popup-body {
		padding: 12px;
	}
	.popup-title {
		color: #1e293b;
		font-weight: 800;
		font-size: 16px;
		margin-bottom: 4px;
	}
	.popup-date {
		color: #94a3b8;
		font-size: 11px;
	}
}
:deep(.amap-logo) {
    display: none !important;
    visibility: hidden !important;
}
:deep(.amap-copyright) {
    display: none !important;
    visibility: hidden !important;
}

</style>
