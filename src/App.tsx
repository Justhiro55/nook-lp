import { AvatarPicker } from './landing/AvatarPicker'
import { DayScene } from './landing/DayScene'
import { Closing, Devices, Friends, Hero, ScheduleScenes, SiteFooter, SiteHeader } from './landing/sections'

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
    </>
  )
}

export default App
