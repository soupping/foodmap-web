import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Clock, MapPin } from "lucide-react";
import { fetchFoodById } from "../stores/foods";
import { formatRelativeTime } from "../lib/location";
import { useAMap } from "../lib/useAMap";
import { Food } from "../types";

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { AMap } = useAMap();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const [food, setFood] = useState<Food | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchFoodById(id).then((data) => {
        setFood(data);
        setLoading(false);
      });
    }
  }, [id]);

  useEffect(() => {
    if (!AMap || !food || !mapContainerRef.current || mapRef.current) return;

    const amap = AMap as {
      Map: new (...args: unknown[]) => unknown;
      Marker: new (...args: unknown[]) => unknown;
    };
    const map = new amap.Map(mapContainerRef.current, {
      zoom: 16,
      center: [food.longitude, food.latitude],
      dragEnable: false,
      zoomEnable: false,
      scrollWheel: false,
      doubleClickZoom: false,
      keyboardEnable: false,
    });
    mapRef.current = map;

    new amap.Marker({
      position: [food.longitude, food.latitude],
      map,
    });

    return () => {
      (map as { destroy: () => void }).destroy();
      mapRef.current = null;
    };
  }, [AMap, food]);

  if (loading) {
    return (
      <div className="app-container">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={22} />
          </button>
          <h1>美食详情</h1>
        </div>
        <div className="center-state">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="app-container">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={22} />
          </button>
          <h1>美食详情</h1>
        </div>
        <div className="center-state">
          <p>未找到该美食</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={22} />
        </button>
        <h1>美食详情</h1>
      </div>

      <div className="page-content">
        <img src={food.image_url} alt={food.description} className="detail-image" />

        <div className="detail-body">
          <p className="detail-desc">{food.description}</p>

          <div className="detail-meta">
            <User size={16} />
            <span>{food.nickname}</span>
          </div>
          <div className="detail-meta">
            <Clock size={16} />
            <span>{formatRelativeTime(food.created_at)}</span>
          </div>

          <div className="detail-map-section">
            <p className="detail-map-title">
              <MapPin size={16} style={{ verticalAlign: "middle", marginRight: 4 }} />
              位置
            </p>
            <p className="detail-map-hint">
              位置已模糊处理（~500米范围），保护用户隐私
            </p>
            <div className="detail-map-container">
              {!AMap && (
                <div className="center-state" style={{ height: "100%" }}>
                  <div className="spinner" />
                </div>
              )}
              <div
                ref={mapContainerRef}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
