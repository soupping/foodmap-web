import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";
import { useAMap } from "../lib/useAMap";
import { fetchFoods } from "../stores/foods";
import { Food } from "../types";

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export default function MapPage() {
  const { AMap, loading, error } = useAMap();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const markersRef = useRef<unknown[]>([]);

  useEffect(() => {
    if (!AMap || !containerRef.current) return;

    const amap = AMap as { Map: new (...args: unknown[]) => unknown; Marker: new (...args: unknown[]) => unknown; InfoWindow: new (...args: unknown[]) => unknown; Pixel: new (x: number, y: number) => unknown };
    const map = new amap.Map(containerRef.current, {
      zoom: 15,
      center: [116.4074, 39.9042],
    });
    mapRef.current = map;

    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        (map as { setCenter: (c: number[]) => void }).setCenter([
          pos.coords.longitude,
          pos.coords.latitude,
        ]);
      },
      () => {},
      { timeout: 5000, enableHighAccuracy: false }
    );

    loadFoods(map);

    return () => {
      (map as { destroy: () => void }).destroy();
      mapRef.current = null;
    };
  }, [AMap]);

  async function loadFoods(map: unknown) {
    const data = await fetchFoods();

    const amap = AMap as {
      Marker: new (opts: { position: number[]; map: unknown }) => unknown;
      InfoWindow: new (opts: { content: string; offset: unknown }) => unknown;
      Pixel: new (x: number, y: number) => unknown;
    };
    if (!amap) return;

    (markersRef.current as { setMap: (m: null) => void }[]).forEach((m) =>
      m.setMap(null)
    );
    markersRef.current = [];

    data.forEach((food: Food) => {
      const marker = new amap.Marker({
        position: [food.longitude, food.latitude],
        map,
      });

      (marker as { on: (e: string, fn: () => void) => void }).on(
        "click",
        () => {
          const infoWin = new amap.InfoWindow({
            content: `<div class="info-window">
              <div class="info-desc">${escapeHtml(food.description)}</div>
              <span class="info-link" data-food-id="${food.id}">查看详情 →</span>
            </div>`,
            offset: new amap.Pixel(0, -30),
          });
          (infoWin as { open: (m: unknown, p: unknown) => void }).open(
            map,
            (marker as { getPosition: () => unknown }).getPosition()
          );

          setTimeout(() => {
            document
              .querySelector(".info-link")
              ?.addEventListener("click", () => {
                navigate(`/detail/${food.id}`);
              });
          }, 50);
        }
      );

      markersRef.current.push(marker);
    });
  }

  if (error) {
    return (
      <div className="map-container">
        <div className="map-error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="map-container">
      {(loading || !AMap) && !error && (
        <div className="map-loading">
          <div className="spinner" />
          <p>地图加载中...</p>
        </div>
      )}
      <div ref={containerRef} className="amap-container" />
      <button className="add-fab" onClick={() => navigate("/add")}>
        <Camera size={26} />
      </button>
    </div>
  );
}
