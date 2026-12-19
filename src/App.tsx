import { AvatarPicker } from './landing/AvatarPicker'
import { DayScene } from './landing/DayScene'
import { Closing, Devices, Friends, Hero, ScheduleScenes, SiteFooter, SiteHeader } from './landing/sections'
import { TestFlightDialog } from './landing/TestFlightButton'

function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <DayScene />
        <ScheduleScenes />
        <AvatarPicker />
        <Friends />
        <Devices />
        <Closing />
      </main>
      <SiteFooter />
      <TestFlightDialog />
    </>
  )
}

export default App
