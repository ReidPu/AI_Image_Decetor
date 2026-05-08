import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UploadCloud, Loader2, ShieldCheck, AlertTriangle, X, Copy, Wifi, WifiOff } from 'lucide-react';

// ─────────────────────────────────────────────
// 粒子背景组件 (Antigravity 风格)
// ─────────────────────────────────────────────
const ParticleBackground = () => {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const mouse = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2, active: false, isDown: false });
  const vanishingPoint = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    const maxZ = 1000;
    const fov = 350;

    const initParticles = () => {
      particles.current = [];
      for (let i = 0; i < 800; i++) {
        const baseX = (Math.random() - 0.5) * window.innerWidth * 3;
        const baseY = (Math.random() - 0.5) * window.innerHeight * 3;
        particles.current.push({
          baseX, baseY, x: baseX, y: baseY,
          z: Math.random() * maxZ,
          speedZ: Math.random() * 2 + 1.5,
          color: `hsl(${Math.random() * 360}, 85%, 60%)`,
          size: Math.random() * 1.5 + 0.5,
        });
      }
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      vanishingPoint.current = { x: canvas.width / 2, y: canvas.height / 2 };
      if (particles.current.length === 0) initParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const parallaxStrength = 0.8;
      const targetX = mouse.current.active
        ? canvas.width / 2 + (canvas.width / 2 - mouse.current.x) * parallaxStrength
        : canvas.width / 2;
      const targetY = mouse.current.active
        ? canvas.height / 2 + (canvas.height / 2 - mouse.current.y) * parallaxStrength
        : canvas.height / 2;

      vanishingPoint.current.x += (targetX - vanishingPoint.current.x) * 0.08;
      vanishingPoint.current.y += (targetY - vanishingPoint.current.y) * 0.08;

      particles.current.forEach(p => {
        let pz = p.z;
        let prevX = p.x;
        let prevY = p.y;

        if (mouse.current.isDown && mouse.current.active) {
          const currentScale = fov / Math.max(1, p.z);
          const x2d = vanishingPoint.current.x + p.x * currentScale;
          const y2d = vanishingPoint.current.y + p.y * currentScale;
          const dx = mouse.current.x - x2d;
          const dy = mouse.current.y - y2d;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const effectRadius = 600;
          if (dist < effectRadius) {
            const force = Math.pow((effectRadius - dist) / effectRadius, 2);
            p.z -= p.speedZ * (1 + force * 2.5);
            const mouse3dX = (mouse.current.x - vanishingPoint.current.x) * (p.z / fov);
            const mouse3dY = (mouse.current.y - vanishingPoint.current.y) * (p.z / fov);
            p.x += (mouse3dX - p.x) * 0.07 * force;
            p.y += (mouse3dY - p.y) * 0.07 * force;
          } else {
            p.z -= p.speedZ;
            p.x += (p.baseX - p.x) * 0.04;
            p.y += (p.baseY - p.y) * 0.04;
          }
        } else {
          p.z -= p.speedZ;
          p.x += (p.baseX - p.x) * 0.04;
          p.y += (p.baseY - p.y) * 0.04;
        }

        if (p.z <= 1) {
          p.z = maxZ;
          p.baseX = (Math.random() - 0.5) * canvas.width * 3;
          p.baseY = (Math.random() - 0.5) * canvas.height * 3;
          p.x = p.baseX; p.y = p.baseY;
          pz = p.z; prevX = p.x; prevY = p.y;
        }

        const scale = fov / p.z;
        const x2d = vanishingPoint.current.x + p.x * scale;
        const y2d = vanishingPoint.current.y + p.y * scale;
        const prevScale = fov / Math.max(1, pz);
        const prevX2d = vanishingPoint.current.x + prevX * prevScale;
        const prevY2d = vanishingPoint.current.y + prevY * prevScale;

        ctx.beginPath();
        ctx.moveTo(prevX2d, prevY2d);
        ctx.lineTo(x2d, y2d);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * scale * 2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = Math.min(1, (maxZ - p.z) / maxZ);
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const onMouseMove = (e) => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; mouse.current.active = true; };
    const onMouseLeave = () => { mouse.current.active = false; mouse.current.isDown = false; };
    const onMouseDown = (e) => { if (e.button === 0) mouse.current.isDown = true; };
    const onMouseUp = (e) => { if (e.button === 0) mouse.current.isDown = false; };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      style={{ background: '#ffffff' }}
    />
  );
};

// ─────────────────────────────────────────────
// 概率条组件
// ─────────────────────────────────────────────
const ProbBar = ({ label, value, color }) => (
  <div>
    <div className="flex justify-between items-center mb-1.5">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      <span className="text-sm font-black text-slate-800">{value}%</span>
    </div>
    <div className="h-2.5 bg-black/10 rounded-full overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]">
      <div
        className={`h-full rounded-full animate-bar ${color}`}
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

// ─────────────────────────────────────────────
// 主应用组件
// ─────────────────────────────────────────────
export default function App() {
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile]       = useState(null);   // 真实 File 对象，用于上传
  const [isDragging, setIsDragging]     = useState(false);
  const [isDetecting, setIsDetecting]   = useState(false);
  const [result, setResult]             = useState(null);
  const [error, setError]               = useState(null);
  const [backendOk, setBackendOk]       = useState(null);   // null=检查中, true=正常, false=离线
  const fileInputRef = useRef(null);

  // ── 启动时检查后端健康状态 ──
  useEffect(() => {
    fetch('/api/health')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => setBackendOk(true))
      .catch(() => setBackendOk(false));
  }, []);

  // ── 处理文件（上传/拖拽/粘贴通用） ──
  const processFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('请上传有效的图片文件（JPG、PNG、WebP 等）');
      return;
    }
    setError(null);
    setResult(null);
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  }, []);

  // ── 支持 Ctrl+V 粘贴图片 ──
  useEffect(() => {
    const handlePaste = (e) => {
      for (const item of e.clipboardData.items) {
        if (item.type.indexOf('image') !== -1) {
          processFile(item.getAsFile());
          e.preventDefault();
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [processFile]);

  // ── 真实 API 调用：发送图片到 Flask 后端 ──
  const handleDetect = async () => {
    if (!imageFile) return;
    setIsDetecting(true);
    setResult(null);
    setError(null);

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const response = await fetch('/api/detect', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '服务器内部错误');

      setResult(data);   // { is_ai, label, confidence, real_prob, fake_prob }
    } catch (err) {
      setError(`检测失败：${err.message}`);
    } finally {
      setIsDetecting(false);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── 拖拽事件 ──
  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop      = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      <ParticleBackground />

      <main className="relative z-10 w-full max-w-2xl">

        {/* ── 标题区 ── */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-3 drop-shadow-[0_4px_10px_rgba(255,255,255,0.8)]">
            AI 图片检测器
          </h1>
          <p className="text-slate-600 font-medium tracking-wide drop-shadow-sm">
            智能检测图片是否由生成式 AI 创作
          </p>

          {/* 后端状态指示器 */}
          <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/70 backdrop-blur-sm shadow-sm border border-slate-200">
            {backendOk === null && <><Loader2 size={12} className="animate-spin text-slate-400" /><span className="text-slate-500">连接后端中…</span></>}
            {backendOk === true  && <><Wifi size={12} className="text-green-500" /><span className="text-green-600">检测引擎已就绪</span></>}
            {backendOk === false && <><WifiOff size={12} className="text-red-500" /><span className="text-red-600">后端离线，请先启动 server.py</span></>}
          </div>
        </div>

        {/* ── 主卡片：液态玻璃容器 ── */}
        <div className="relative rounded-[2.5rem] p-8 md:p-12 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15),0_0_0_1px_rgba(255,255,255,0.4)]">

          {/* 外层透明边缘 */}
          <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent backdrop-blur-[2px] overflow-hidden pointer-events-none shadow-[inset_0_2px_10px_rgba(255,255,255,1),inset_0_-4px_10px_rgba(0,0,0,0.05)] border border-white/70">
            <div className="absolute top-0 left-0 w-[150%] h-[40%] bg-gradient-to-b from-white/70 to-transparent rotate-[-5deg] origin-top-left opacity-90" />
          </div>

          {/* 中心毛玻璃核心 */}
          <div
            className="absolute inset-0 rounded-[2.5rem] bg-white/70 backdrop-blur-[80px] pointer-events-none"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 80%)',
              maskImage:       'radial-gradient(ellipse at center, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 80%)',
            }}
          />

          {/* ── 卡片内容 ── */}
          <div className="relative z-10">

            {/* 错误提示 */}
            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50/90 border border-red-200 text-red-700 text-sm font-medium flex items-center gap-2">
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {/* ── 未上传图片：拖拽上传区 ── */}
            {!imagePreview ? (
              <div
                id="upload-zone"
                className={`relative flex flex-col items-center justify-center w-full h-72 rounded-[1.5rem] transition-all duration-300 cursor-pointer overflow-hidden ${
                  isDragging
                    ? 'bg-blue-50/50 shadow-[inset_0_10px_30px_rgba(59,130,246,0.3),inset_0_0_0_2px_rgba(59,130,246,0.5)]'
                    : 'bg-black/5 hover:bg-black/10 shadow-[inset_0_10px_25px_rgba(0,0,0,0.08),inset_0_2px_5px_rgba(0,0,0,0.05),0_2px_0_rgba(255,255,255,0.8)] border border-black/10'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={(e) => processFile(e.target.files[0])}
                />
                <div className="p-6 bg-gradient-to-b from-white to-slate-100 shadow-[0_15px_30px_rgba(0,0,0,0.1),inset_0_4px_6px_rgba(255,255,255,1),inset_0_-4px_6px_rgba(0,0,0,0.05)] rounded-full mb-6 text-blue-500 hover:scale-105 hover:shadow-[0_20px_40px_rgba(0,0,0,0.15),inset_0_4px_6px_rgba(255,255,255,1)] transition-all border border-slate-200">
                  <UploadCloud size={36} className="drop-shadow-sm" />
                </div>
                <p className="text-lg font-bold text-slate-800 mb-3 drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)]">
                  点击上传，或将图片拖拽到这里
                </p>
                <p className="text-sm text-slate-500 flex items-center gap-1 font-medium">
                  <Copy size={13} /> 也可直接按
                  <kbd className="bg-white/90 border border-slate-300 px-2 py-0.5 rounded-md text-xs mx-0.5 font-mono shadow-[0_2px_0_rgba(200,200,200,0.5),inset_0_1px_0_rgba(255,255,255,1)]">Ctrl+V</kbd>
                  粘贴
                </p>
              </div>

            ) : (
              /* ── 已上传：图片预览 + 检测区 ── */
              <div className="space-y-6">

                {/* 图片预览 */}
                <div className="relative rounded-[1.5rem] overflow-hidden shadow-[inset_0_8px_20px_rgba(0,0,0,0.15),inset_0_2px_5px_rgba(0,0,0,0.1),0_2px_0_rgba(255,255,255,0.9)] bg-black/5 flex items-center justify-center min-h-[200px] max-h-[380px] p-3 border border-black/10">
                  <img
                    src={imagePreview}
                    alt="待检测图片"
                    className="max-w-full max-h-[360px] object-contain rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
                  />
                  {/* 关闭按钮 */}
                  {!isDetecting && !result && (
                    <button
                      id="clear-btn"
                      onClick={clearImage}
                      className="absolute top-5 right-5 p-2 bg-slate-800/80 hover:bg-slate-900 backdrop-blur-md text-white rounded-full transition-all shadow-[0_4px_10px_rgba(0,0,0,0.2)] active:scale-95"
                    >
                      <X size={18} />
                    </button>
                  )}
                  {/* 扫描动画覆盖层 */}
                  {isDetecting && (
                    <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] flex items-center justify-center rounded-xl m-3 overflow-hidden">
                      <div
                        className="absolute left-0 w-full h-1.5 bg-blue-400 shadow-[0_0_20px_8px_rgba(96,165,250,0.7)]"
                        style={{ animation: 'scan 1.8s ease-in-out infinite' }}
                      />
                    </div>
                  )}
                </div>

                {/* 检测按钮 */}
                {!result && (
                  <button
                    id="detect-btn"
                    onClick={handleDetect}
                    disabled={isDetecting || backendOk === false}
                    className="w-full py-5 px-6 rounded-2xl text-white font-bold text-xl bg-gradient-to-b from-blue-400 to-blue-600 shadow-[0_15px_30px_rgba(37,99,235,0.4),inset_0_2px_4px_rgba(255,255,255,0.6),inset_0_-6px_10px_rgba(0,0,0,0.3),0_0_0_1px_rgba(29,78,216,0.5)] transition-all active:shadow-[inset_0_6px_15px_rgba(0,0,0,0.4)] active:translate-y-1.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
                  >
                    {isDetecting ? (
                      <><Loader2 className="animate-spin" size={26} /> 深度模型分析中…</>
                    ) : (
                      '启动检测引擎'
                    )}
                  </button>
                )}

                {/* ── 结果卡片 ── */}
                {result && (
                  <div className={`animate-result p-6 rounded-[1.5rem] border relative overflow-hidden ${
                    result.is_ai
                      ? 'bg-red-50/90 border-red-200 shadow-[0_20px_40px_rgba(220,38,38,0.1)]'
                      : 'bg-green-50/90 border-green-200 shadow-[0_20px_40px_rgba(22,163,74,0.1)]'
                  }`}>
                    {/* 卡片高光 */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/60 to-transparent pointer-events-none" />

                    <div className="relative z-10 space-y-5">
                      {/* 判断结果头部 */}
                      <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-full shrink-0 shadow-[0_10px_20px_rgba(0,0,0,0.08),inset_0_2px_5px_rgba(255,255,255,0.9)] ${
                          result.is_ai
                            ? 'bg-gradient-to-b from-red-100 to-red-200 text-red-600'
                            : 'bg-gradient-to-b from-green-100 to-green-200 text-green-600'
                        }`}>
                          {result.is_ai ? <AlertTriangle size={30} /> : <ShieldCheck size={30} />}
                        </div>
                        <div>
                          <h2 className={`text-2xl font-extrabold ${result.is_ai ? 'text-red-700' : 'text-green-700'}`}>
                            {result.is_ai ? '检测为 AI 生成图像' : '未检测到 AI 生成痕迹'}
                          </h2>
                          <p className="text-sm text-slate-500 mt-0.5 font-medium">
                            模型置信度：<span className="font-bold text-slate-700">{result.confidence}%</span>
                            &nbsp;·&nbsp;引擎：CvT-13 微调模型
                          </p>
                        </div>
                      </div>

                      {/* 概率条 */}
                      <div className="bg-white/60 backdrop-blur-md p-5 rounded-2xl border border-slate-100 shadow-[inset_0_2px_5px_rgba(255,255,255,1),0_4px_10px_rgba(0,0,0,0.03)] space-y-3">
                        <ProbBar label="真实图片概率" value={result.real_prob} color="bg-gradient-to-r from-green-400 to-emerald-500" />
                        <ProbBar label="AI 生成概率"  value={result.fake_prob} color="bg-gradient-to-r from-orange-400 to-red-500" />
                      </div>

                      {/* 重新检测按钮 */}
                      <button
                        id="retry-btn"
                        onClick={clearImage}
                        className="w-full py-4 rounded-xl font-bold text-slate-700 bg-gradient-to-b from-white to-slate-50 border border-slate-200 shadow-[0_5px_15px_rgba(0,0,0,0.05),inset_0_2px_2px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(0,0,0,0.05)] hover:from-slate-50 hover:to-slate-100 transition-all active:translate-y-0.5"
                      >
                        检测另一张图片
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-slate-400 text-sm mt-8 font-medium">
          图片仅在本地安全处理，不会上传至任何云端服务器。
        </p>
      </main>
    </div>
  );
}
