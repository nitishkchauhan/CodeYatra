import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '@/components/ui/Toast';
import { findStage, stageLessonStatuses } from '@/content';
import { findPath, type Lang } from '@/content/paths';
import { goalForMinutes, levelFor, recommendPathId, startPoint, type About, type Interest, type Minutes, type Who, type Why, type Year } from '@/content/paths/recommend';
import { CheckStep } from '@/features/onboarding/CheckStep';
import { Trail } from '@/features/onboarding/Frame';
import { HelloStep } from '@/features/onboarding/HelloStep';
import { PlanStep } from '@/features/onboarding/PlanStep';
import { GoalStep, LangStep, MakeStep, WhoStep } from '@/features/onboarding/QuestionSteps';
import { TimeStep } from '@/features/onboarding/TimeStep';
import { haptic } from '@/lib/haptics';
import { syncReminder } from '@/lib/reminders';
import { track } from '@/lib/telemetry';
import { useAccount } from '@/state/account';
import { useProgress } from '@/state/progress';
import { colors } from '@/theme';

/** The steps after the first screen. The placement goal picks a language; every other goal picks something to make. */
const STEPS = ['who', 'goal', 'pick', 'check', 'time', 'plan'] as const;
type Step = 'hello' | (typeof STEPS)[number];

/** The app's opening: run a line of code, answer five quick questions, see the plan, start the first lesson. */
export default function Onboarding() {
  const { finishOnboarding, state } = useProgress();
  const { enabled: accountsEnabled } = useAccount();
  const toast = useToast();
  const [step, setStep] = useState<Step>('hello');
  const [name, setName] = useState(state.name);
  const [who, setWho] = useState<Who | null>(null);
  const [year, setYear] = useState<Year | null>(null);
  const [goal, setGoal] = useState<Why | null>(null);
  const [lang, setLang] = useState<Lang>('python');
  const [make, setMake] = useState<Interest | null>(null);
  const [puzzles, setPuzzles] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<Minutes>(20);
  const [time, setTime] = useState({ hour: 19, minute: 0 });
  const [remind, setRemind] = useState(false);
  /** The path the learner picked instead of the suggestion; undefined follows the suggestion. */
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [choosing, setChoosing] = useState(false);
  const leaving = useRef(false);
  const [starting, setStarting] = useState(false);

  const index = STEPS.indexOf(step as (typeof STEPS)[number]);
  const next = () => setStep(STEPS[index + 1]);
  const back = () => {
    if (choosing) setChoosing(false);
    else setStep(index > 0 ? STEPS[index - 1] : 'hello');
  };

  // Android's back button goes one step back; on the first screen it leaves the app as usual.
  const goBack = useRef(back);
  useEffect(() => {
    goBack.current = back;
  });
  useEffect(() => {
    if (Platform.OS !== 'android' || step === 'hello') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack.current();
      return true;
    });
    return () => sub.remove();
  }, [step]);

  // Signing in on the first screen restores an onboarded account.
  if (state.onboarded && !starting) return <Redirect href="/" />;

  const about: About | null =
    who && goal
      ? {
          who,
          why: goal,
          interest: goal === 'job' ? 'unsure' : (make ?? 'unsure'),
          ...(who === 'college' && year ? { year } : {}),
          ...(goal === 'job' ? { lang } : {}),
          ...(puzzles === null ? {} : { puzzles }),
        }
      : null;
  const pathId = picked !== undefined ? picked : about ? recommendPathId(about) : null;

  const start = () => {
    if (!about || leaving.current) return;
    leaving.current = true;
    setStarting(true);
    const from = startPoint(pathId ?? recommendPathId(about), about);
    finishOnboarding({
      name,
      level: levelFor(about.who),
      stageId: from.stageId,
      pathId,
      knownStops: from.known,
      dailyGoal: goalForMinutes(minutes),
      about,
      reminder: { enabled: remind, ...time },
    });
    // The path can change on the last screen, and the reminder text names it.
    if (remind) void syncReminder({ enabled: true, ...time }, { name, minutes, pathTitle: findPath(pathId)?.title });
    track('onboarding_done', {
      who: about.who,
      why: about.why,
      interest: about.interest,
      lang: about.lang ?? 'none',
      puzzles: about.puzzles ?? 'skipped',
      minutes,
      path: pathId ?? 'none',
      reminder: remind,
    });
    haptic.success();
    // Home goes underneath, so closing the lesson lands there.
    const stage = findStage(from.stageId);
    const first = [...stageLessonStatuses(stage, state.completed)].find(([, s]) => s === 'current')?.[0];
    router.replace('/');
    if (first) router.push({ pathname: '/lesson/[id]', params: { id: first } });
  };

  const remindMe = async () => {
    const ok = await syncReminder({ enabled: true, ...time }, { name, minutes, pathTitle: findPath(pathId)?.title });
    setRemind(ok || Platform.OS === 'web');
    if (!ok && Platform.OS !== 'web') toast('Notifications are off. You can turn reminders on later in Profile.');
    next();
  };
  const noReminder = () => {
    // They may have said yes, come back, and changed their mind.
    if (remind) void syncReminder({ enabled: false, ...time });
    setRemind(false);
    next();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        {step === 'hello' ? (
          <HelloStep name={name} onName={setName} onNext={() => setStep('who')} onSignIn={accountsEnabled ? () => router.push('/account') : undefined} />
        ) : (
          <Trail index={index} count={STEPS.length} onBack={back} />
        )}
        {step === 'who' ? <WhoStep name={name} who={who} year={year} onWho={setWho} onYear={setYear} onNext={next} /> : null}
        {step === 'goal' ? (
          <GoalStep
            goal={goal}
            onGoal={(g) => {
              setGoal(g);
              setPicked(undefined);
            }}
            onNext={next}
          />
        ) : null}
        {step === 'pick' && goal === 'job' ? <LangStep lang={lang} onLang={setLang} onNext={next} /> : null}
        {step === 'pick' && goal !== 'job' ? (
          <MakeStep
            make={make}
            onMake={(m) => {
              setMake(m);
              setPicked(undefined);
            }}
            onNext={next}
          />
        ) : null}
        {step === 'check' ? (
          <CheckStep
            onDone={(n) => {
              setPuzzles(n);
              next();
            }}
          />
        ) : null}
        {step === 'time' ? <TimeStep time={time} minutes={minutes} onTime={setTime} onMinutes={setMinutes} onRemind={remindMe} onNext={noReminder} /> : null}
        {step === 'plan' && about ? (
          <PlanStep
            name={name}
            about={about}
            pathId={pathId}
            minutes={minutes}
            reminder={remind ? time : null}
            choosing={choosing}
            onChoosing={setChoosing}
            onPick={(id) => {
              setPicked(id);
              setChoosing(false);
            }}
            onStart={start}
          />
        ) : null}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
