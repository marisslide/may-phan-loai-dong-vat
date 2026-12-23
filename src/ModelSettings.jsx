import React, { useEffect, useState } from 'react';
import { X, Link2, RefreshCw, Info, ExternalLink } from 'lucide-react';
import { modelBaseUrl } from './animalUtils';

export default function ModelSettings({ currentUrl, defaultUrl, threshold, onClose, onSave, modelStatus }) {
  const [url, setUrl] = useState(currentUrl);
  const [level, setLevel] = useState(String(Math.round(threshold * 100)));
  const [error, setError] = useState('');

  useEffect(() => {
    setUrl(currentUrl);
    setLevel(String(Math.round(threshold * 100)));
  }, [currentUrl, threshold]);

  function submit(event) {
    event.preventDefault();
    const normalized = modelBaseUrl(url);
    if (normalized && !/^https:\/\//i.test(normalized)) {
      setError('URL mô hình cần bắt đầu bằng https://');
      return;
    }
    const n = Number(level);
    if (!Number.isFinite(n) || n < 1 || n > 99) {
      setError('Ngưỡng tin cậy cần nằm trong khoảng 1–99%.');
      return;
    }
    setError('');
    onSave({ url: normalized, threshold: n / 100 });
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div className="modal-head">
          <div className="modal-icon"><Link2 size={22} /></div>
          <div><h2 id="settings-title">Kết nối mô hình AI</h2><p>Cài đặt dành cho giáo viên</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Đóng"><X /></button>
        </div>
        <div className={`model-status status-${modelStatus}`}>
          <span className="status-dot" />
          {modelStatus === 'ready' ? 'Mô hình đã sẵn sàng' : modelStatus === 'loading' ? 'Đang tải mô hình...' : modelStatus === 'error' ? 'Chưa tải được mô hình' : 'Chưa kết nối mô hình'}
        </div>
        <form onSubmit={submit} className="settings-form">
          <label htmlFor="model-url">URL mô hình Teachable Machine</label>
          <input id="model-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://teachablemachine.withgoogle.com/models/xxxxx/" autoComplete="url" />
          <small>Dán URL thư mục mô hình đã xuất. Ví dụ URL kết thúc bằng dấu /.</small>
          <label htmlFor="threshold">Ngưỡng tin cậy tối thiểu: {level}%</label>
          <input id="threshold" type="range" min="40" max="95" step="5" value={level} onChange={(e) => setLevel(e.target.value)} className="range-input" />
          <div className="range-labels"><span>40% – dễ dự đoán</span><span>95% – thận trọng</span></div>
          {error && <p className="form-error">{error}</p>}
          <div className="settings-note"><Info size={18} /><span>Cần huấn luyện mô hình với các lớp Chó, Mèo, Gà, Vịt và nên có thêm lớp “Khác”. Nếu chưa có URL, ứng dụng vẫn mở được camera và tải ảnh nhưng sẽ không đưa ra dự đoán giả.</span></div>
          <div className="settings-actions">
            <button type="button" className="button button-soft" onClick={() => { setUrl(defaultUrl); setLevel('70'); }}>Khôi phục mặc định</button>
            <button type="submit" className="button button-primary"><RefreshCw size={17} /> Lưu và kết nối</button>
          </div>
        </form>
        <a className="help-link" href="https://teachablemachine.withgoogle.com/" target="_blank" rel="noreferrer">Mở Teachable Machine <ExternalLink size={14} /></a>
      </section>
    </div>
  );
}
