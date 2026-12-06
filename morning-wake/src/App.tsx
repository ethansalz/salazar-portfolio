import { ArmScreen } from './components/ArmScreen'
import { RingingScreen } from './components/RingingScreen'
import { RoutineScreen } from './components/RoutineScreen'
import { useAlarmEngine } from './hooks/useAlarmEngine'

export default function App() {
  const engine = useAlarmEngine()
  const { state } = engine

  const ringing =
    state.phase === 'ringing' || state.phase === 'ringing_fallback'

  return (
    <main className={`app ${ringing ? 'app--ringing' : ''}`}>
      {ringing ? (
        <RingingScreen
          episodeTitle={state.episodeTitle}
          fallback={state.phase === 'ringing_fallback'}
          statusMessage={engine.statusMessage}
          onDismiss={engine.dismissWithQr}
        />
      ) : state.phase === 'routine' ? (
        <RoutineScreen
          episodeTitle={state.episodeTitle}
          isPlaying={engine.isPlaying}
          statusMessage={engine.statusMessage}
          onTogglePause={() => {
            void engine.togglePause()
          }}
          onStop={engine.stopRoutine}
        />
      ) : (
        <ArmScreen
          wakeTime={state.wakeTime}
          phase={state.phase}
          nowLabel={engine.nowLabel}
          statusMessage={engine.statusMessage}
          onArm={engine.arm}
          onDisarm={engine.disarm}
          onTest={() => {
            void engine.testRingNow()
          }}
        />
      )}
    </main>
  )
}
