import { useState } from 'react'
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react'
import { Button, Modal } from './ui'
import { Logo } from '../app/Layout'
import { bannerDismissed, canInstall, dismissBanner, promptInstall, useInstall } from '../lib/install'
import { feedback } from '../lib/sound'
import { toast } from './toast'

function useInstallAction() {
  const s = useInstall()
  const [help, setHelp] = useState(false)
  const install = async () => {
    if (s.deferred) {
      if (await promptInstall()) { feedback('complete'); toast('SaherIslam installed! Open it from your home screen.', 'ok') }
    } else setHelp(true)
  }
  return { s, install, help, setHelp }
}

export function InstallBanner() {
  const { s, install, help, setHelp } = useInstallAction()
  const [hidden, setHidden] = useState(bannerDismissed)
  if (!canInstall(s) || hidden) return null
  return (
    <>
      <div className="animate-pop mb-5 flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-3 pr-2">
        <div className="shrink-0 rounded-xl bg-surface p-1.5 shadow-sm"><Logo small /></div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold">Install SaherIslam</div>
          <div className="text-xs text-muted">Full-screen app on your home screen, with prayer notifications and offline Quran.</div>
        </div>
        <Button size="sm" variant="gold" onClick={install}><Download size={14} /> Install</Button>
        <button onClick={() => { dismissBanner(); setHidden(true) }} className="rounded-lg p-1.5 text-muted hover:bg-surface" aria-label="Dismiss"><X size={16} /></button>
      </div>
      <InstallHelp open={help} onClose={() => setHelp(false)} />
    </>
  )
}

export function InstallButton({ className }: { className?: string }) {
  const { s, install, help, setHelp } = useInstallAction()
  if (s.installed) return <p className={`${className ?? ''} text-sm text-ok`}>✓ SaherIslam is installed on this device.</p>
  return (
    <>
      <Button variant="outline" className={className} onClick={install}><Smartphone size={16} /> Install app on this device</Button>
      <InstallHelp open={help} onClose={() => setHelp(false)} />
    </>
  )
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-brand-ink">{n}</span>
      <span className="pt-0.5 text-sm">{children}</span>
    </li>
  )
}
const Key = ({ children }: { children: React.ReactNode }) => (
  <span className="mx-0.5 inline-flex items-center gap-1 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-xs font-semibold">{children}</span>
)

export function InstallHelp({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = useInstall((s) => s.platform)
  return (
    <Modal open={open} onClose={onClose} title="Install SaherIslam">
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
        <Logo />
        <p className="text-sm text-muted">It installs straight from your browser: free, no app store, and it updates itself.</p>
      </div>
      {p === 'ios-safari' ? (
        <ol className="grid gap-3">
          <Step n={1}>Tap the <Key><Share size={13} /> Share</Key> button in Safari's toolbar (bottom of the screen, or top on iPad).</Step>
          <Step n={2}>Scroll down and tap <Key><PlusSquare size={13} /> Add to Home Screen</Key>.</Step>
          <Step n={3}>Tap <Key>Add</Key>. Open SaherIslam from your home screen.</Step>
          <Step n={4}>For prayer notifications, open the installed app, go to <b>Prayer times</b> and turn notifications on (iOS 16.4 or newer).</Step>
        </ol>
      ) : p === 'ios-other' ? (
        <ol className="grid gap-3">
          <Step n={1}>On iPhone, apps can only be added to the home screen from <b>Safari</b>.</Step>
          <Step n={2}>Copy this page's link and open it in Safari.</Step>
          <Step n={3}>Then tap <Key><Share size={13} /> Share</Key> → <Key><PlusSquare size={13} /> Add to Home Screen</Key>.</Step>
          <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(location.origin); toast('Link copied', 'ok') }}>Copy link</Button>
        </ol>
      ) : p === 'android' ? (
        <ol className="grid gap-3">
          <Step n={1}>Open the browser menu <Key><MoreVertical size={13} /></Key> (top right in Chrome).</Step>
          <Step n={2}>Tap <Key>Install app</Key> or <Key>Add to Home screen</Key>.</Step>
          <Step n={3}>Confirm. SaherIslam appears with your other apps.</Step>
        </ol>
      ) : (
        <ol className="grid gap-3">
          <Step n={1}>In Chrome or Edge, click the install icon <Key><Download size={13} /></Key> at the right end of the address bar.</Step>
          <Step n={2}>Or open the browser menu and choose <Key>Install SaherIslam</Key> (Chrome: <i>Cast, save and share → Install</i>; Edge: <i>Apps → Install</i>).</Step>
          <Step n={3}>Safari on Mac: <Key>File</Key> → <Key>Add to Dock</Key>. Firefox can't install web apps, so use Chrome or Edge.</Step>
        </ol>
      )}
      <Button className="mt-5 w-full" onClick={onClose}>Got it</Button>
    </Modal>
  )
}
