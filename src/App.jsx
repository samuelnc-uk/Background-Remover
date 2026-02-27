import { useState, useRef, useEffect } from 'react'
import { Upload, Download, RefreshCw, Trash2, Image as ImageIcon } from 'lucide-react'
import './App.css'

function App() {
  const [originalImage, setOriginalImage] = useState(null)
  const [processedImage, setProcessedImage] = useState(null)
  const [tolerance, setTolerance] = useState(20)
  const [isProcessing, setIsProcessing] = useState(false)
  const canvasRef = useRef(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setOriginalImage(event.target.result)
        setProcessedImage(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeBackground = () => {
    if (!originalImage) return
    setIsProcessing(true)
    
    const img = new Image()
    img.src = originalImage
    img.onload = () => {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      
      canvas.width = img.width
      canvas.height = img.height
      
      ctx.drawImage(img, 0, 0)
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      
      // Target white: 255, 255, 255
      // Tolerance defines how far from 255 we allow
      const threshold = 255 - tolerance

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        
        // If all channels are above the threshold, make it transparent
        if (r >= threshold && g >= threshold && b >= threshold) {
          data[i + 3] = 0 // Alpha = 0
        }
      }
      
      ctx.putImageData(imageData, 0, 0)
      setProcessedImage(canvas.toDataURL('image/png'))
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (originalImage) {
      removeBackground()
    }
  }, [originalImage, tolerance])

  const handleDownload = () => {
    if (!processedImage) return
    const link = document.createElement('a')
    link.download = 'removed-background.png'
    link.href = processedImage
    link.click()
  }

  const reset = () => {
    setOriginalImage(null)
    setProcessedImage(null)
    setTolerance(20)
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>CleanBG</h1>
        <p className="text-muted">Remove white backgrounds instantly with precision.</p>
      </header>

      {!originalImage ? (
        <div className="upload-section glass">
          <label className="upload-label">
            <div className="icon-wrapper">
              <Upload size={48} className="text-accent" />
            </div>
            <div>
              <h3>Upload Image</h3>
              <p className="text-muted">Supports JPG, PNG, WEBP</p>
            </div>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              className="hidden" 
            />
          </label>
        </div>
      ) : (
        <>
          <div className="editor-section">
            <div className="preview-card glass">
              <div className="slider-header">
                <h3>Original</h3>
                <span className="text-muted">White Background</span>
              </div>
              <div className="image-container">
                <img src={originalImage} alt="Original" />
              </div>
            </div>

            <div className="preview-card glass">
              <div className="slider-header">
                <h3>Result</h3>
                <span className="text-muted">Transparent PNG</span>
              </div>
              <div className="image-container transparency-bg">
                {processedImage ? (
                  <img src={processedImage} alt="Processed" />
                ) : (
                  <RefreshCw className="animate-spin" />
                )}
              </div>
            </div>
          </div>

          <div className="controls glass">
            <div className="control-group">
              <div className="slider-header">
                <label>Tolerance</label>
                <span>{tolerance}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={tolerance} 
                onChange={(e) => setTolerance(parseInt(e.target.value))} 
              />
              <p className="text-muted small">Higher tolerance removes more off-white pixels.</p>
            </div>

            <div className="button-group">
              <button onClick={reset} className="btn btn-outline">
                <Trash2 size={18} />
                Start Over
              </button>
              <button 
                onClick={handleDownload} 
                disabled={!processedImage} 
                className="btn btn-primary"
              >
                <Download size={18} />
                Download PNG
              </button>
            </div>
          </div>
        </>
      )}

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
      
      <footer className="footer text-muted">
        <p>Built for speed and privacy. No images leave your browser.</p>
      </footer>
    </div>
  )
}

export default App
