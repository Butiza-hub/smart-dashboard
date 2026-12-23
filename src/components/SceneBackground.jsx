import './SceneBackground.css'

export default function SceneBackground({ nightOpacity }) {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-layer scene-day" />
      <div className="scene-layer scene-night" style={{ opacity: nightOpacity }} />
    </div>
  )
}