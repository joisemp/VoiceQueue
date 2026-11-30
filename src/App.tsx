import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AlertTriangle, Mic, Moon, Phone, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { ThemeProvider, useTheme } from 'next-themes'
import { services } from '@/data'
import { createInitialState, reducer } from '@/flow/reducer'
import { t } from '@/i18n/translations'
import { isSpeechRecognitionSupported, VoiceRecognizer } from '@/speech/recognition'
import { speak, cancelSpeech } from '@/speech/synthesis'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toaster } from '@/components/ui/sonner'
import { cn } from '@/lib/utils'

const SAMPLE_PHRASES = {
  en: 'Book my turn at the nearest diagnostic centre',
  hi: 'नज़दीकी लैब में मेरा टर्न बुक करो',
  hinglish: 'Mera turn book karo at the nearest lab',
  kn: 'ಹತ್ತಿರದ ಲ್ಯಾಬ್‌ನಲ್ಲಿ ನನ್ನ ಟರ್ನ್ ಬುಕ್ ಮಾಡಿ',
  ta: 'அருகிலுள்ள லேபில் என் டர்னை பதிவு செய்',
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const dark = theme === 'dark'
  return (
    <Button
      variant="outline"
      size="icon"
      className="min-h-12 min-w-12"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

function VoiceQueueApp() {
  const speechSupported = isSpeechRecognitionSupported()
  const [state, dispatch] = useReducer(reducer, undefined, () => createInitialState(speechSupported))
  const recognizer = useRef(new VoiceRecognizer())
  const listenAfterSpeak = useRef(false)
  const lastSpokenId = useRef('')
  const skipDialogClose = useRef(false)
  const [textInput, setTextInput] = useState('')
  const transcriptEnd = useRef<HTMLDivElement>(null)
  const langRef = useRef(state.lang)
  const demoRef = useRef(state.demoMode)
  const supportedRef = useRef(state.speechSupported)
  langRef.current = state.lang
  demoRef.current = state.demoMode
  supportedRef.current = state.speechSupported

  const listen = useCallback(() => {
    listenAfterSpeak.current = false
    const started = recognizer.current.start(langRef.current, {
      onStart: () => dispatch({ type: 'SET_MIC', micState: 'listening' }),
      onSpeechStart: () => cancelSpeech(),
      onResult: (transcript, confidence) => {
        dispatch({ type: 'USER_INPUT', transcript, confidence })
      },
      onError: (err) => {
        if (err === 'no-speech') {
          dispatch({ type: 'SILENCE_TIMEOUT' })
        } else if (err !== 'aborted') {
          dispatch({ type: 'SET_MIC', micState: 'idle' })
        }
      },
    })
    if (!started) {
      dispatch({ type: 'SET_MIC', micState: 'idle' })
    }
  }, [])

  // Speak when a new app prompt arrives
  useEffect(() => {
    if (state.micState !== 'speaking' || !state.lastPrompt) return
    const lastApp = [...state.transcript].reverse().find((e) => e.role === 'app')
    if (!lastApp || lastSpokenId.current === lastApp.id) return
    lastSpokenId.current = lastApp.id
    const shouldListen =
      state.step !== 'token' && state.step !== 'cancelled' && state.step !== 'idle'
    listenAfterSpeak.current = shouldListen
    const prompt = state.lastPrompt
    const lang = state.lang
    speak(prompt, lang, () => {
      if (listenAfterSpeak.current && supportedRef.current && !demoRef.current) {
        dispatch({ type: 'SET_MIC', micState: 'listening' })
        listen()
      } else {
        dispatch({ type: 'SET_MIC', micState: 'idle' })
      }
    })
  }, [state.lastPrompt, state.micState, state.step, state.lang, state.transcript, listen])

  // Turn alert toast
  useEffect(() => {
    if (state.turnAlertShown && state.selectedCentre) {
      toast.warning(t(state.lang, 'turnNear', { centre: state.selectedCentre.name }))
    }
  }, [state.turnAlertShown, state.lang, state.selectedCentre])

  // Queue tick every 10s
  useEffect(() => {
    if (state.step !== 'token') return
    const id = setInterval(() => dispatch({ type: 'TICK_QUEUE' }), 10000)
    return () => clearInterval(id)
  }, [state.step])

  // Geolocation on mount
  useEffect(() => {
    try {
      if (!navigator.geolocation) {
        dispatch({ type: 'GEO_RESULT', ok: false })
        return
      }
      navigator.geolocation.getCurrentPosition(
        () => dispatch({ type: 'GEO_RESULT', ok: true, area: 'nearby' }),
        () => dispatch({ type: 'GEO_RESULT', ok: false }),
        { timeout: 4000 },
      )
    } catch {
      dispatch({ type: 'GEO_RESULT', ok: false })
    }
  }, [])

  useEffect(() => {
    transcriptEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.transcript.length])

  useEffect(() => () => recognizer.current.stop(), [])

  const onMic = () => {
    cancelSpeech()
    recognizer.current.stop()
    if (state.micState === 'listening') {
      recognizer.current.stop()
      dispatch({ type: 'SET_MIC', micState: 'idle' })
      return
    }
    if (state.step === 'idle' || state.transcript.length === 0) {
      dispatch({ type: 'START_GREETING' })
      return
    }
    listen()
  }

  const submitText = (value: string) => {
    const v = value.trim()
    if (!v) return
    cancelSpeech()
    recognizer.current.stop()
    dispatch({
      type: 'USER_INPUT',
      transcript: v,
      confidence: state.simulateNoise ? 0.3 : 0.95,
    })
    setTextInput('')
  }

  const progress =
    state.initialPeopleAhead > 0
      ? Math.round(((state.initialPeopleAhead - state.peopleAhead) / state.initialPeopleAhead) * 100)
      : 0

  const micLabel =
    state.micState === 'listening'
      ? t(state.lang, 'listening')
      : state.micState === 'thinking'
        ? t(state.lang, 'thinking')
        : state.micState === 'speaking'
          ? t(state.lang, 'speaking')
          : t(state.lang, 'idle')

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-gradient-to-b from-background via-background to-secondary/40 px-4 pb-8 pt-4">
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-bold tracking-tight text-primary">VoiceQueue</p>
          <p className="text-sm text-muted-foreground">Book your turn by voice</p>
        </div>
        <ThemeToggle />
      </header>

      {!state.speechSupported && (
        <Alert className="mb-3">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Chrome recommended</AlertTitle>
          <AlertDescription>{t(state.lang, 'chromeHint')}</AlertDescription>
        </Alert>
      )}

      {state.turnAlertShown && state.peopleAhead <= 2 && state.step === 'token' && (
        <Alert variant="warning" className="mb-3 border-2 border-accent">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle className="text-base">Turn alert</AlertTitle>
          <AlertDescription className="text-base">
            {t(state.lang, 'turnNear', { centre: state.selectedCentre?.name ?? '' })}
          </AlertDescription>
        </Alert>
      )}

      <div className="mb-3 flex items-center justify-between gap-3">
        <Badge
          variant={state.micState === 'listening' ? 'accent' : 'secondary'}
          className="px-3 py-1 text-sm"
        >
          {micLabel}
        </Badge>
        <div className="flex items-center gap-2">
          <label htmlFor="demo-mode" className="text-sm font-medium">
            {t(state.lang, 'demoMode')}
          </label>
          <Switch
            id="demo-mode"
            checked={state.demoMode}
            onCheckedChange={(v) => dispatch({ type: 'SET_DEMO', demoMode: v })}
            aria-label="Toggle demo mode"
          />
        </div>
      </div>

      <Card className="mb-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Conversation</CardTitle>
          <CardDescription>Everything said appears here</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-44 rounded-md border bg-muted/30 p-3">
            <ul className="space-y-2">
              {state.transcript.length === 0 && (
                <li className="text-sm text-muted-foreground">Tap the mic to begin.</li>
              )}
              {state.transcript.map((entry) => (
                <li
                  key={entry.id}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm leading-relaxed',
                    entry.role === 'app'
                      ? 'bg-primary/10 text-foreground'
                      : 'ml-4 bg-card text-foreground shadow-sm',
                  )}
                >
                  <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {entry.role === 'app' ? 'VoiceQueue' : 'You'}
                  </span>
                  {entry.text}
                </li>
              ))}
              <div ref={transcriptEnd} />
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="mb-4 flex flex-col items-center gap-3">
        <button
          type="button"
          aria-label="Microphone"
          onClick={onMic}
          className={cn(
            'flex h-28 w-28 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
            state.micState === 'listening' && 'animate-pulse-mic',
            state.micState === 'speaking' && 'opacity-90',
          )}
        >
          <Mic className="h-12 w-12" aria-hidden />
        </button>
        <p className="text-center text-sm text-muted-foreground">
          {state.step === 'idle' ? 'Tap mic and allow microphone access' : 'Speak, or use Demo mode'}
        </p>
      </div>

      {(state.step === 'centreChoice' || (state.showTapFallback && state.centres.length > 0)) && (
        <section className="mb-4 space-y-2" aria-label="Centres">
          <h2 className="text-base font-semibold">Nearby centres</h2>
          {state.centres.map((c) => (
            <Card
              key={c.id}
              className={cn(
                'cursor-pointer transition hover:border-primary',
                state.selectedCentre?.id === c.id && 'border-primary ring-2 ring-primary/30',
              )}
              onClick={() => dispatch({ type: 'SELECT_CENTRE', centreId: c.id })}
            >
              <CardHeader className="flex-row items-start justify-between space-y-0 p-4">
                <div>
                  <CardTitle className="text-lg">{c.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {c.distanceKm} km · {c.area}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{c.waitMinutes} min wait</Badge>
              </CardHeader>
            </Card>
          ))}
        </section>
      )}

      {(state.step === 'serviceChoice' ||
        (state.showTapFallback && state.selectedCentre && !state.selectedService)) && (
        <section className="mb-4 space-y-2" aria-label="Services">
          <h2 className="text-base font-semibold">{t(state.lang, 'askService')}</h2>
          <div className="grid gap-2">
            {services.map((s) => (
              <Button
                key={s.id}
                size="lg"
                variant="outline"
                className="h-14 justify-start text-base"
                onClick={() => dispatch({ type: 'SELECT_SERVICE', serviceId: s.id })}
              >
                {s.name}
              </Button>
            ))}
          </div>
        </section>
      )}

      {state.step === 'reschedule' && (
        <section className="mb-4 space-y-2" aria-label="Evening slots">
          <h2 className="text-base font-semibold">{t(state.lang, 'askReschedule')}</h2>
          <div className="grid gap-2">
            {state.slots.map((slot) => (
              <Button
                key={slot.id}
                size="lg"
                variant="outline"
                className="h-14 text-base"
                onClick={() => dispatch({ type: 'SELECT_SLOT', slotId: slot.id })}
              >
                {slot.label}
              </Button>
            ))}
          </div>
        </section>
      )}

      {state.step === 'token' && state.token && (
        <Card className="mb-4 border-2 border-primary/40 bg-card">
          <CardHeader className="items-center text-center">
            <CardDescription className="text-base">Your token</CardDescription>
            <CardTitle className="text-6xl font-bold tracking-tight text-primary">
              {state.token}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-base">
              <span>People ahead</span>
              <span className="font-semibold">{state.peopleAhead}</span>
            </div>
            <div className="flex justify-between text-base">
              <span>Est. wait</span>
              <span className="font-semibold">{state.waitMinutes} min</span>
            </div>
            <Progress value={progress} aria-label="Queue progress" />
            <p className="text-center text-sm text-muted-foreground">
              {state.selectedService?.name} at {state.selectedCentre?.name}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <Button size="lg" variant="secondary" onClick={() => dispatch({ type: 'RETRY' })}>
          {t(state.lang, 'retry')}
        </Button>
        {state.showTapFallback && (
          <Button size="lg" variant="outline" asChild>
            <a href="tel:+919999999999" aria-label="Call centre">
              <Phone className="mr-1" />
              {t(state.lang, 'callCentre')}
            </a>
          </Button>
        )}
      </div>

      {state.demoMode && (
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t(state.lang, 'samplePhrases')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Tabs defaultValue="en">
              <TabsList>
                <TabsTrigger value="en">EN</TabsTrigger>
                <TabsTrigger value="hi">HI</TabsTrigger>
                <TabsTrigger value="hinglish">Hinglish</TabsTrigger>
                <TabsTrigger value="kn">KN</TabsTrigger>
                <TabsTrigger value="ta">TA</TabsTrigger>
              </TabsList>
              {(Object.keys(SAMPLE_PHRASES) as (keyof typeof SAMPLE_PHRASES)[]).map((key) => (
                <TabsContent key={key} value={key}>
                  <Button
                    size="lg"
                    className="h-auto min-h-12 w-full whitespace-normal py-3 text-left"
                    variant="outline"
                    onClick={() => submitText(SAMPLE_PHRASES[key])}
                  >
                    {SAMPLE_PHRASES[key]}
                  </Button>
                </TabsContent>
              ))}
            </Tabs>
            <Separator />
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                submitText(textInput)
              }}
            >
              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type what you would say…"
                aria-label="Demo text input"
              />
              <Button type="submit" size="lg">
                Send
              </Button>
            </form>
            <div className="flex flex-wrap gap-2">
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  dispatch({ type: 'SET_SIMULATE_NOISE', value: true })
                  toast.message('Next input will be treated as low confidence')
                }}
              >
                {t(state.lang, 'simulateNoise')}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => dispatch({ type: 'SPEED_UP_QUEUE' })}
                disabled={state.step !== 'token'}
              >
                {t(state.lang, 'speedUpQueue')}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!state.speechSupported && !state.demoMode && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            submitText(textInput)
          }}
        >
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type your request…"
            aria-label="Text fallback input"
          />
          <Button type="submit" size="lg">
            Send
          </Button>
        </form>
      )}

      <AlertDialog
        open={state.dialogOpen}
        onOpenChange={(open) => {
          if (!open && !skipDialogClose.current) {
            dispatch({ type: 'CONFIRM_NO' })
          }
          skipDialogClose.current = false
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {state.dialogKind === 'cancel'
                ? t(state.lang, 'confirmCancel')
                : state.dialogKind === 'reschedule'
                  ? t(state.lang, 'confirmReschedule', { slot: state.selectedSlot?.label ?? '' })
                  : t(state.lang, 'confirmBooking', {
                      service: state.selectedService?.name ?? '',
                      centre: state.selectedCentre?.name ?? '',
                      token: state.token ?? '',
                      wait: state.waitMinutes,
                    })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Say yes to confirm, or tap Yes. Never confirmed without your yes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="h-12 min-h-12 text-base"
              onClick={() => {
                skipDialogClose.current = true
                dispatch({ type: 'CONFIRM_NO' })
              }}
            >
              {t(state.lang, 'no')}
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-12 min-h-12 text-base"
              onClick={() => {
                skipDialogClose.current = true
                dispatch({ type: 'CONFIRM_YES' })
              }}
            >
              {t(state.lang, 'yes')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <VoiceQueueApp />
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  )
}
