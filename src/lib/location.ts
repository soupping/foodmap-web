import { LocationCoords } from "../types";

const FUZZ_RADIUS = 0.0045; // ~500m in decimal degrees

function randomOffset(): number {
  return (Math.random() - 0.5) * 2 * FUZZ_RADIUS;
}

export function fuzzLocation(coords: LocationCoords): LocationCoords {
  return {
    latitude: coords.latitude + randomOffset(),
    longitude: coords.longitude + randomOffset(),
  };
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  if (diffDay < 7) return `${diffDay}天前`;
  return date.toLocaleDateString("zh-CN");
}
