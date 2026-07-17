import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, MapPin } from "lucide-react";
import { createFood } from "../stores/foods";
import { fuzzLocation } from "../lib/location";
import { LocationCoords } from "../types";

export default function AddPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {},
        { timeout: 10000, enableHighAccuracy: false }
      );
    }
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit() {
    if (!image) {
      alert("请先选择一张美食照片");
      return;
    }
    if (!nickname.trim()) {
      alert("请输入昵称");
      return;
    }
    if (!description.trim()) {
      alert("写点什么吧");
      return;
    }
    if (!location) {
      alert("正在获取位置，请稍后重试");
      return;
    }

    setUploading(true);
    const fuzzed = fuzzLocation(location);

    const food = await createFood({
      image_uri: URL.createObjectURL(image),
      nickname: nickname.trim(),
      description: description.trim(),
      latitude: fuzzed.latitude,
      longitude: fuzzed.longitude,
    });

    setUploading(false);

    if (food) {
      navigate("/map", { replace: true });
    } else {
      alert("分享失败，请检查网络后重试");
    }
  }

  return (
    <div className="app-container">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={22} />
        </button>
        <h1>分享美食</h1>
      </div>

      <div className="page-content">
        <div className="add-form">
          {/* Image Picker */}
          <div
            className={`image-picker${preview ? " has-image" : ""}`}
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="预览" className="image-preview" />
            ) : (
              <>
                <Camera size={48} />
                <span>拍照或选择照片</span>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />

          {/* Nickname */}
          <input
            className="form-input"
            placeholder="你的昵称"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
          />

          {/* Description */}
          <textarea
            className="form-input form-textarea"
            placeholder="描述一下你做的美食吧..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
          />
          <div className="char-count">{description.length}/200</div>

          {/* Location */}
          {location && (
            <div className="location-info">
              <MapPin size={16} />
              <span>位置已获取（已模糊处理，保护你的隐私）</span>
            </div>
          )}

          {/* Submit */}
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                分享中...
              </>
            ) : (
              "分享到美食地图"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
