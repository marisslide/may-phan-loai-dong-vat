import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera, ImagePlus, ArrowLeft, Home as HomeIcon, BookOpen, Settings2,
  Sparkles, ScanLine, RotateCcw, CheckCircle2, AlertCircle, XCircle,
  Upload, RefreshCw, ShieldCheck, Info, ChevronRight, PawPrint, SwitchCamera
} from 'lucide-react';
import RobotBuddy from './RobotBuddy.jsx';
import ModelSettings from './ModelSettings.jsx';
import { ANIMALS, analyzePredictions, formatPercent, modelBaseUrl } from './animalUtils.js';

const DEFAULT_MODEL_URL = 'https://teachablemachine.withgoogle.com/models/vml-bOzro/';
const ENV_MODEL_URL = modelBaseUrl(import.meta.env.VITE_TM_MODEL_URL || DEFAULT_MODEL_URL);
const ENV_THRESHOLD = Number(import.meta.env.VITE_CONFIDENCE_THRESHOLD || 0.7);
const MAX_FILE_SIZE = 12 * 1024 * 1024;

function getInitialModelUrl() {
  try {
    const saved = window.localStorage.getItem('ai-buddy-model-url');
    return saved ? modelBaseUrl(saved) : ENV_MODEL_URL;
  } catch {
    return ENV_MODEL_URL;
  }
}

function getInitialThreshold() {
  try {
    const saved = window.localStorage.getItem('ai-buddy-threshold');
    const parsed = saved ? Number(saved) : ENV_THRESHOLD;
    return Number.isFinite(parsed) && parsed > 0 && parsed < 1 ? parsed : 0.7;
  } catch {
    return ENV_THRESHOLD;
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không thể đọc ảnh này. Em hãy thử chọn ảnh khác nhé!'));
    reader.readAsDataURL(file);
  });
}

function Header({ onSettings, modelStatus, onHome }) {
  return (
    <header className="app-header">
      <button className="brand" onClick={onHome} aria-label="Về trang chủ">
        <span className="brand-mark"><RobotBuddy compact /></span>
        <span className="brand-text"><strong>AI BUDDY</strong><small>Máy phân loại động vật</small></span>
      </button>
      <div className={`top-status status-${modelStatus}`}>
        <i />
        <span>{modelStatus === 'ready' ? 'AI sẵn sàng' : modelStatus === 'loading' ? 'Đang tải AI' : 'Chưa kết nối AI'}</span>
      </div>
      <button className="header-settings" onClick={onSettings} aria-label="Cài đặt mô hình AI"><Settings2 size={20} /></button>
    </header>
  );
}

function AnimalChips() {
  return (
    <div className="animal-chips">
      {ANIMALS.map((animal) => (
        <div className={`animal-chip chip-${animal.color}`} key={animal.id}>
          <span>{animal.emoji}</span><strong>{animal.label}</strong>
        </div>
      ))}
    </div>
  );
}

function HomeView({ onCamera, onUpload, onLibrary, modelStatus, onSettings }) {
  return (
    <main className="home-view">
      <section className="hero-card">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> CÙNG AI KHÁM PHÁ</div>
          <h1>Máy phân loại<br /><span>động vật</span></h1>
          <p>Xin chào! Hãy đưa hình ảnh cho AI Buddy. Chúng mình cùng xem máy nhận diện con vật nhé!</p>
          <div className="hero-ready"><span className={`ready-dot ${modelStatus}`} />{modelStatus === 'ready' ? 'AI Buddy đã sẵn sàng!' : modelStatus === 'loading' ? 'AI Buddy đang chuẩn bị...' : 'AI Buddy đang chờ mô hình AI'}</div>
        </div>
        <div className="hero-mascot"><div className="mascot-glow" /><RobotBuddy mood="happy" /><span className="mascot-spark spark-one">✦</span><span className="mascot-spark spark-two">✧</span><span className="mascot-note">Xin chào!</span></div>
        <div className="hero-cloud cloud-one" /><div className="hero-cloud cloud-two" />
      </section>

      {modelStatus !== 'ready' && (
        <section className={`connection-card connection-${modelStatus}`}>
          <div className="connection-icon"><Info size={20} /></div>
          <div className="connection-text">
            <strong>{modelStatus === 'loading' ? 'Đang kết nối mô hình AI' : modelStatus === 'error' ? 'Chưa tải được mô hình AI' : 'Cần kết nối mô hình AI'}</strong>
            <span>{modelStatus === 'loading' ? 'Mô hình đang được tải. Em có thể chọn ảnh trước.' : 'Giáo viên cần kết nối mô hình đã huấn luyện để ứng dụng nhận diện thật.'}</span>
          </div>
          <button onClick={onSettings}>Cài đặt</button>
        </section>
      )}

      <section className="action-section">
        <div className="section-heading"><span className="heading-icon"><ScanLine size={19} /></span><div><h2>Bắt đầu quét ảnh</h2><p>Chọn một cách đưa ảnh cho AI Buddy</p></div></div>
        <div className="action-grid">
          <button className="action-card camera-card" onClick={onCamera}>
            <span className="action-illustration"><Camera size={34} strokeWidth={2.4} /></span>
            <span className="action-title">Mở camera</span>
            <span className="action-description">Chụp ảnh con vật ngay bây giờ</span>
            <span className="action-arrow"><ChevronRight size={19} /></span>
          </button>
          <button className="action-card upload-card" onClick={onUpload}>
            <span className="action-illustration"><ImagePlus size={34} strokeWidth={2.4} /></span>
            <span className="action-title">Tải ảnh lên</span>
            <span className="action-description">Chọn ảnh có sẵn trong điện thoại</span>
            <span className="action-arrow"><ChevronRight size={19} /></span>
          </button>
        </div>
      </section>

      <section className="learn-section">
        <div className="section-heading"><span className="heading-icon heading-green"><PawPrint size={19} /></span><div><h2>Bốn người bạn AI đang học</h2><p>Hãy cùng quan sát đặc điểm của từng con vật</p></div></div>
        <AnimalChips />
      </section>

      <button className="library-link" onClick={onLibrary}><span className="library-icon"><BookOpen size={19} /></span><span><strong>Thư viện động vật</strong><small>Xem hình minh họa và đặc điểm của 4 loài</small></span><ChevronRight className="library-chevron" size={20} /></button>
      <div className="home-footnote"><ShieldCheck size={15} /> Ảnh được xử lý trên thiết bị khi mô hình hỗ trợ. Không cần đăng nhập.</div>
    </main>
  );
}

function CameraView({ onBack, onCapture, onUpload }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState('');
  const [facing, setFacing] = useState('environment');
  const [starting, setStarting] = useState(true);
  const [capturing, setCapturing] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      setStarting(true);
      setCameraError('');
      stopCamera();
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Trình duyệt chưa hỗ trợ camera hoặc trang web chưa dùng HTTPS. Em có thể tải ảnh lên thay thế nhé!');
        setStarting(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 } }
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (error) {
        const message = error?.name === 'NotAllowedError'
          ? 'Camera chưa được cấp quyền. Em hãy cho phép trình duyệt dùng camera hoặc chọn ảnh từ thư viện nhé!'
          : error?.name === 'NotFoundError'
            ? 'Không tìm thấy camera trên thiết bị này. Em hãy tải ảnh lên nhé!'
            : 'Chưa mở được camera. Em hãy thử lại hoặc tải ảnh lên nhé!';
        if (!cancelled) setCameraError(message);
      } finally {
        if (!cancelled) setStarting(false);
      }
    }
    start();
    return () => { cancelled = true; stopCamera(); };
  }, [facing, stopCamera]);

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    setCapturing(true);
    const canvas = document.createElement('canvas');
    const maxSide = 1280;
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    stopCamera();
    onCapture(dataUrl, 'Ảnh chụp từ camera');
  }

  return (
    <main className="camera-view">
      <div className="subpage-top"><button className="back-button" onClick={onBack}><ArrowLeft size={19} /> Quay lại</button><span className="step-pill">BƯỚC 1 · CHỤP ẢNH</span></div>
      <div className="camera-heading"><h1>Đưa con vật vào khung nhé!</h1><p>Giữ điện thoại chắc tay và chụp ảnh rõ một chút.</p></div>
      <div className="camera-frame">
        {cameraError ? (
          <div className="camera-fallback"><div className="fallback-icon"><Camera size={34} /></div><strong>Chưa mở được camera</strong><p>{cameraError}</p><button className="button button-primary" onClick={onUpload}><ImagePlus size={18} /> Chọn ảnh từ thư viện</button></div>
        ) : (
          <>
            <video ref={videoRef} playsInline muted className="camera-video" />
            <div className="scan-overlay"><span className="corner top-left" /><span className="corner top-right" /><span className="corner bottom-left" /><span className="corner bottom-right" /><div className="scan-line" /></div>
            {starting && <div className="camera-loading"><div className="mini-spinner" />Đang mở camera...</div>}
          </>
        )}
      </div>
      <div className="camera-controls">
        <button className="switch-camera" onClick={() => setFacing((value) => value === 'environment' ? 'user' : 'environment')} disabled={!!cameraError || starting} aria-label="Đổi camera"><SwitchCamera size={20} /><span>Đổi camera</span></button>
        <button className="shutter" onClick={capture} disabled={!!cameraError || starting || capturing} aria-label="Chụp ảnh"><span /></button>
        <button className="switch-camera" onClick={onUpload}><ImagePlus size={20} /><span>Chọn ảnh</span></button>
      </div>
      <div className="camera-tip"><Sparkles size={16} /> Hãy chụp một con vật rõ nét, không quá xa nhé!</div>
    </main>
  );
}

function ResultView({ imageSrc, imageLabel, modelStatus, predictionStatus, result, onHome, onNewScan, onSettings, onVerify }) {
  const animal = result?.animal;
  const isSuccess = result?.status === 'success';
  const isUnknown = result?.status === 'unknown';
  const isUncertain = result?.status === 'uncertain';
  const showBars = Array.isArray(result?.predictions) && result.predictions.length > 0;

  return (
    <main className="result-view">
      <div className="subpage-top"><button className="back-button" onClick={onHome}><ArrowLeft size={19} /> Trang chủ</button><span className="step-pill">KẾT QUẢ QUÉT ẢNH</span></div>
      <div className="result-title"><span className="result-spark">✦</span><h1>AI Buddy đã xem ảnh!</h1><p>Cùng kiểm tra xem máy đoán có đúng không nhé.</p></div>
      <section className={`result-card ${isSuccess ? 'result-success' : isUnknown || isUncertain ? 'result-warning' : ''}`}>
        <div className="result-image-wrap">
          <img src={imageSrc} alt="Ảnh động vật vừa quét" className="result-image" />
          <span className="image-source-pill"><ScanLine size={14} /> {imageLabel}</span>
        </div>
        {predictionStatus === 'loading' ? (
          <div className="prediction-message"><div className="big-spinner" /><strong>AI Buddy đang quan sát...</strong><span>Mình đang tìm hiểu hình ảnh này.</span></div>
        ) : predictionStatus === 'error' ? (
          <div className="prediction-message prediction-error"><AlertCircle size={38} /><strong>Chưa phân tích được ảnh</strong><span>{result?.message || 'Em hãy thử chọn ảnh khác nhé!'}</span></div>
        ) : modelStatus !== 'ready' && result?.status === 'not-configured' ? (
          <div className="prediction-message prediction-error"><Info size={38} /><strong>AI Buddy chưa được kết nối</strong><span>Giáo viên cần kết nối mô hình đã huấn luyện để máy nhận diện hình ảnh thật.</span><button className="button button-primary" onClick={onSettings}>Kết nối mô hình AI</button></div>
        ) : isSuccess ? (
          <div className="prediction-message">
            <div className={`animal-result-icon animal-${animal.color}`}>{animal.emoji}</div>
            <span className="guess-label">AI BUDDY ĐOÁN ĐÂY LÀ</span>
            <strong className="animal-name">{animal.label.toUpperCase()}!</strong>
            <div className="confidence-pill"><CheckCircle2 size={16} /> Mức độ dự đoán: {formatPercent(result.top?.probability)}</div>
            <p className="animal-trait">{animal.traits}</p>
          </div>
        ) : (
          <div className="prediction-message prediction-error">
            <RobotBuddy mood={isUnknown ? 'surprised' : 'thinking'} compact />
            <strong>{isUnknown ? 'AI Buddy chưa nhận ra!' : 'AI Buddy chưa thật chắc chắn!'}</strong>
            <span>{result?.message || 'Em hãy thử một hình ảnh khác nhé!'}</span>
          </div>
        )}

        {showBars && (
          <div className="probability-panel">
            <div className="probability-heading"><strong>Máy đã dự đoán như thế nào?</strong><small>Các con số là mức độ dự đoán của mô hình.</small></div>
            {ANIMALS.map((item) => {
              const prediction = result.predictions.find((entry) => entry.animalId === item.id);
              const value = prediction?.probability || 0;
              return (
                <div className="probability-row" key={item.id}>
                  <span className="probability-animal">{item.emoji} {item.label}</span>
                  <div className="progress-track"><span className={`progress-fill fill-${item.color}`} style={{ width: `${Math.max(0, Math.min(100, value * 100))}%` }} /></div>
                  <strong>{formatPercent(value)}</strong>
                </div>
              );
            })}
            {result.predictions.filter((entry) => entry.animalId === 'other').map((entry, index) => (
              <div className="probability-row" key={`other-${index}`}><span className="probability-animal">❔ Khác</span><div className="progress-track"><span className="progress-fill fill-other" style={{ width: `${Math.max(0, Math.min(100, entry.probability * 100))}%` }} /></div><strong>{formatPercent(entry.probability)}</strong></div>
            ))}
          </div>
        )}
      </section>

      {predictionStatus === 'done' && (isSuccess || isUnknown || isUncertain) && (
        <section className="verify-card">
          <div className="verify-robot"><RobotBuddy mood="thinking" compact /></div>
          <div className="verify-copy"><strong>AI Buddy đã đoán đúng chưa?</strong><span>Em hãy quan sát lại ảnh và tự kiểm tra nhé!</span></div>
          {result?.verified ? <div className="verified-note"><CheckCircle2 size={18} /> Cảm ơn em đã kiểm tra!</div> : (
            <div className="verify-actions"><button className="verify-yes" onClick={() => onVerify(true)}><CheckCircle2 size={17} /> Máy đoán đúng</button><button className="verify-no" onClick={() => onVerify(false)}><XCircle size={17} /> Máy đoán chưa đúng</button></div>
          )}
          {result?.verified && <p className="verify-feedback">{result.verified === 'yes' ? 'Tuyệt vời! Em đã kiểm tra kết quả rất tốt!' : 'Cảm ơn em đã kiểm tra! Máy cũng có thể mắc lỗi. Hãy cùng quan sát kỹ hơn nhé!'}</p>}
        </section>
      )}

      <div className="result-actions"><button className="button button-primary" onClick={onNewScan}><RefreshCw size={18} /> Quét ảnh khác</button><button className="button button-soft" onClick={onHome}><HomeIcon size={18} /> Về trang chủ</button></div>
      <p className="result-reminder"><ShieldCheck size={15} /> AI có thể nhầm. Con người cần quan sát và kiểm tra kết quả của máy.</p>
    </main>
  );
}

function LibraryView({ onBack }) {
  return (
    <main className="library-view">
      <div className="subpage-top"><button className="back-button" onClick={onBack}><ArrowLeft size={19} /> Quay lại</button><span className="step-pill">CÙNG TÌM HIỂU</span></div>
      <div className="camera-heading"><h1>Thư viện động vật</h1><p>Bốn người bạn mà AI Buddy đang học nhận diện.</p></div>
      <div className="library-animal-grid">
        {ANIMALS.map((animal) => (
          <article className={`library-animal-card library-${animal.color}`} key={animal.id}>
            <div className="library-animal-emoji">{animal.emoji}</div>
            <h2>{animal.label}</h2>
            <span className="english-name">{animal.english}</span>
            <p>{animal.traits}</p>
          </article>
        ))}
      </div>
      <div className="library-observe"><span>🔎</span><div><strong>Mẹo quan sát</strong><p>Hãy nhìn kỹ số chân, hình dáng tai, mỏ và đuôi để phân biệt các con vật nhé!</p></div></div>
    </main>
  );
}

export default function App() {
  const [view, setView] = useState('home');
  const [modelUrl, setModelUrl] = useState(getInitialModelUrl);
  const [threshold, setThreshold] = useState(getInitialThreshold);
  const [model, setModel] = useState(null);
  const [modelRevision, setModelRevision] = useState(0);
  const [modelStatus, setModelStatus] = useState(modelUrl ? 'loading' : 'not-configured');
  const [modelError, setModelError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const [imageLabel, setImageLabel] = useState('Ảnh đã chọn');
  const [predictionStatus, setPredictionStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const uploadRef = useRef(null);
  const predictionRunRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let loadedModel = null;
    async function loadModel() {
      setModel(null);
      setModelError('');
      if (!modelUrl) {
        setModelStatus('not-configured');
        return;
      }
      setModelStatus('loading');
      try {
        const tmImage = await import('@teachablemachine/image');
        const base = modelBaseUrl(modelUrl);
        loadedModel = await tmImage.load(`${base}model.json`, `${base}metadata.json`);
        if (cancelled) return;
        setModel(loadedModel);
        setModelStatus('ready');
      } catch (error) {
        if (cancelled) return;
        console.error('Model loading error:', error);
        setModelError('Không tải được mô hình. Hãy kiểm tra URL, model.json và metadata.json.');
        setModelStatus('error');
      }
    }
    loadModel();
    return () => { cancelled = true; };
  }, [modelUrl, modelRevision]);

  useEffect(() => {
    if (view !== 'result' || !imageSrc) return undefined;
    const runId = ++predictionRunRef.current;
    let cancelled = false;
    if (!model) {
      const status = modelStatus === 'loading' ? 'loading' : 'done';
      setPredictionStatus(status);
      if (status === 'done') setResult({ status: 'not-configured', message: modelError || 'Giáo viên cần kết nối mô hình AI trước khi nhận diện.' });
      return undefined;
    }
    setPredictionStatus('loading');
    setResult(null);
    const image = new Image();
    image.onload = async () => {
      try {
        const predictions = await model.predict(image);
        if (cancelled || runId !== predictionRunRef.current) return;
        setResult(analyzePredictions(predictions, threshold));
        setPredictionStatus('done');
      } catch (error) {
        console.error('Prediction error:', error);
        if (!cancelled) {
          setResult({ status: 'error', message: 'Mô hình chưa phân tích được ảnh này. Em hãy thử ảnh khác nhé!' });
          setPredictionStatus('error');
        }
      }
    };
    image.onerror = () => {
      if (!cancelled) {
        setResult({ status: 'error', message: 'Không mở được hình ảnh. Em hãy chọn ảnh khác nhé!' });
        setPredictionStatus('error');
      }
    };
    image.src = imageSrc;
    return () => { cancelled = true; };
  }, [view, imageSrc, model, modelStatus, modelError, threshold]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Tệp này chưa phải hình ảnh. Em hãy chọn JPG, PNG hoặc WEBP nhé!');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setUploadError('Ảnh hơi lớn. Em hãy chọn ảnh nhỏ hơn 12 MB nhé!');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setImageSrc(dataUrl);
      setImageLabel('Ảnh từ thư viện');
      setResult(null);
      setPredictionStatus('idle');
      setView('result');
    } catch (error) {
      setUploadError(error.message || 'Không đọc được ảnh.');
    }
  }

  function handleCapture(dataUrl, label) {
    setImageSrc(dataUrl);
    setImageLabel(label || 'Ảnh chụp từ camera');
    setResult(null);
    setPredictionStatus('idle');
    setView('result');
  }

  function openUpload() {
    setUploadError('');
    uploadRef.current?.click();
  }

  function saveModelSettings({ url, threshold: nextThreshold }) {
    setModelUrl(url);
    setModelRevision((revision) => revision + 1);
    setThreshold(nextThreshold);
    try {
      window.localStorage.setItem('ai-buddy-model-url', url);
      window.localStorage.setItem('ai-buddy-threshold', String(nextThreshold));
    } catch (error) {
      console.warn('Không thể lưu cài đặt vào trình duyệt:', error);
    }
  }

  function resetHome() {
    setView('home');
    setImageSrc('');
    setResult(null);
    setPredictionStatus('idle');
    setUploadError('');
  }

  return (
    <div className="app-shell">
      <Header onSettings={() => setSettingsOpen(true)} modelStatus={modelStatus} onHome={resetHome} />
      <div className="page-wrap">
        {uploadError && <div className="global-error"><AlertCircle size={17} />{uploadError}<button onClick={() => setUploadError('')} aria-label="Đóng thông báo"><XCircle size={16} /></button></div>}
        {view === 'home' && <HomeView onCamera={() => setView('camera')} onUpload={openUpload} onLibrary={() => setView('library')} modelStatus={modelStatus} onSettings={() => setSettingsOpen(true)} />}
        {view === 'camera' && <CameraView onBack={resetHome} onCapture={handleCapture} onUpload={openUpload} />}
        {view === 'result' && <ResultView imageSrc={imageSrc} imageLabel={imageLabel} modelStatus={modelStatus} predictionStatus={predictionStatus} result={result} onHome={resetHome} onNewScan={() => { setView('home'); setImageSrc(''); setResult(null); }} onSettings={() => setSettingsOpen(true)} onVerify={(value) => setResult((current) => ({ ...current, verified: value ? 'yes' : 'no' }))} />}
        {view === 'library' && <LibraryView onBack={resetHome} />}
      </div>
      <footer className="app-footer"><span>🤖 AI Buddy</span><span>Quan sát kỹ – Kiểm tra kết quả – Học vui mỗi ngày</span></footer>
      <input ref={uploadRef} className="file-input-hidden" type="file" accept="image/jpeg,image/png,image/webp,image/*" onChange={handleUpload} />
      {settingsOpen && <ModelSettings currentUrl={modelUrl} defaultUrl={ENV_MODEL_URL} threshold={threshold} modelStatus={modelStatus} onClose={() => setSettingsOpen(false)} onSave={saveModelSettings} />}
    </div>
  );
}
