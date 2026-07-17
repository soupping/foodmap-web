import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchFoods } from "../stores/foods";
import { formatRelativeTime } from "../lib/location";
import { Food } from "../types";

export default function TimelinePage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFoods();
  }, []);

  async function loadFoods() {
    const data = await fetchFoods();
    setFoods(data);
    setLoading(false);
  }

  if (loading) {
    return (
      <>
        <div className="timeline-header">
          <h1>美食时光</h1>
        </div>
        <div className="center-state">
          <div className="spinner" />
        </div>
      </>
    );
  }

  if (foods.length === 0) {
    return (
      <>
        <div className="timeline-header">
          <h1>美食时光</h1>
        </div>
        <div className="timeline-empty">
          <p className="empty-text">还没有美食记录</p>
          <p className="empty-subtext">去地图页面添加第一条吧！</p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="timeline-header">
        <h1>美食时光</h1>
      </div>
      <div className="timeline-list">
        {foods.map((food) => (
          <Link
            key={food.id}
            to={`/detail/${food.id}`}
            className="food-card"
          >
            <img
              src={food.image_url}
              alt={food.description}
              className="food-card-image"
              loading="lazy"
            />
            <div className="food-card-body">
              <p className="food-card-desc">{food.description}</p>
              <div className="food-card-footer">
                <span className="food-card-nickname">{food.nickname}</span>
                <span className="food-card-time">
                  {formatRelativeTime(food.created_at)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
