import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  chapter: string;
}

// Class 9 Maths quiz — aligned with the Term 1 & Term 2 syllabus
const QUESTIONS: QuizQuestion[] = [
  { chapter: 'Ch 1 · Coordinates', q: 'Distance between points (1, 2) and (4, 6)?', options: ['3', '5', '7', '√7'], answer: 1 },
  { chapter: 'Ch 1 · Coordinates', q: 'Midpoint of (2, 4) and (6, 8)?', options: ['(4, 6)', '(8, 12)', '(3, 5)', '(4, 12)'], answer: 0 },
  { chapter: 'Ch 2 · Polynomials', q: 'Degree of a linear polynomial is…', options: ['0', '1', '2', '3'], answer: 1 },
  { chapter: 'Ch 3 · Numbers', q: 'Which of these is irrational?', options: ['√4', '√2', '0.5', '22/7 approx. value'], answer: 1 },
  { chapter: 'Ch 3 · Numbers', q: 'Decimal expansion of 1/3 is…', options: ['Terminating', 'Non-terminating recurring', 'Non-terminating non-recurring', 'Undefined'], answer: 1 },
  { chapter: 'Ch 4 · Identities', q: '(a + b)² equals…', options: ['a² + b²', 'a² + 2ab + b²', 'a² − 2ab + b²', 'a² − b²'], answer: 1 },
  { chapter: 'Ch 5 · Circles', q: 'The line from centre to midpoint of a chord is…', options: ['Parallel to chord', 'Perpendicular to chord', 'Equal to radius always', 'A tangent'], answer: 1 },
  { chapter: 'Ch 6 · Mensuration', q: 'Area of a circle is…', options: ['2πr', 'πr²', 'πd', '½πr²'], answer: 1 },
  { chapter: 'Ch 6 · Mensuration', q: 'Heron\'s formula uses…', options: ['Radius', 'Semi-perimeter s', 'Diameter', 'Chord length'], answer: 1 },
  { chapter: 'Ch 7 · Probability', q: 'Probability of an impossible event is…', options: ['0', '0.5', '1', 'Depends on trials'], answer: 0 },
  { chapter: 'Ch 8 · Progressions', q: 'In AP 3, 5, 7, … the nth term is…', options: ['n + 2', '2n + 1', '3n', 'n² + 2'], answer: 1 },
  { chapter: 'Ch 8 · Progressions', q: 'Sum of first n natural numbers is…', options: ['n²', 'n(n+1)/2', 'n(n−1)/2', '(n+1)²'], answer: 1 },
  { chapter: 'Ch 10 · Angles', q: 'Sum of angles of a triangle is…', options: ['90°', '180°', '270°', '360°'], answer: 1 },
  { chapter: 'Ch 11 · Triangles', q: 'Midpoint theorem: segment joining midpoints of two sides is…', options: ['Perpendicular to third side', 'Parallel to third side and half its length', 'Equal to third side', 'A median'], answer: 1 },
  { chapter: 'Ch 13 · Equations', q: 'Slope of the line y = 2x + 3 is…', options: ['3', '2', 'x', '−3'], answer: 1 },
];

const TIME_PER_Q = 15;

type Phase = 'start' | 'playing' | 'result';

export default function LiveQuiz({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('start');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_Q);
  const [answered, setAnswered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const q = QUESTIONS[idx];

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startQuiz = () => {
    setPhase('playing');
    setIdx(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setTimeLeft(TIME_PER_Q);
  };

  useEffect(() => {
    if (phase !== 'playing' || answered) {
      stopTimer();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stopTimer();
          setAnswered(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, idx, answered]);

  const pick = (i: number) => {
    if (answered) return;
    setSelected(i);
    setAnswered(true);
    stopTimer();
    if (i === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= QUESTIONS.length) {
      setPhase('result');
    } else {
      setIdx(idx + 1);
      setSelected(null);
      setAnswered(false);
      setTimeLeft(TIME_PER_Q);
    }
  };

  const grade = () => {
    const pct = Math.round((score / QUESTIONS.length) * 100);
    if (pct >= 80) return { label: 'Maths Master!', emoji: '🏆', color: colors.success };
    if (pct >= 50) return { label: 'Great job!', emoji: '🎯', color: colors.primary };
    return { label: 'Keep practicing!', emoji: '💪', color: colors.accent };
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="game-controller" size={20} color={colors.primary} />
              <Text style={styles.headerTitle}>Class Quiz</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.muted} />
            </Pressable>
          </View>

          {phase === 'start' && (
            <View style={styles.body}>
              <Text style={styles.bigEmoji}>🧠</Text>
              <Text style={styles.startTitle}>Quick Maths Quiz</Text>
              <Text style={styles.startSub}>
                {QUESTIONS.length} questions · {TIME_PER_Q}s each · based on Class 9 syllabus
              </Text>
              <Pressable style={styles.playBtn} onPress={startQuiz}>
                <Ionicons name="play" size={18} color={colors.white} />
                <Text style={styles.playBtnText}>Start Quiz</Text>
              </Pressable>
            </View>
          )}

          {phase === 'playing' && (
            <View style={styles.body}>
              <View style={styles.progressRow}>
                <Text style={styles.progressText}>
                  Q{idx + 1}/{QUESTIONS.length}
                </Text>
                <View style={[styles.timerBadge, timeLeft <= 5 && { backgroundColor: colors.dangerSoft }]}>
                  <Ionicons name="time" size={13} color={timeLeft <= 5 ? colors.danger : colors.primary} />
                  <Text style={[styles.timerText, timeLeft <= 5 && { color: colors.danger }]}>{timeLeft}s</Text>
                </View>
                <Text style={styles.scoreText}>⭐ {score}</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((idx + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }]} />
              </View>

              <Text style={styles.chapterTag}>{q.chapter}</Text>
              <Text style={styles.question}>{q.q}</Text>

              {q.options.map((opt, i) => {
                let bg = colors.bg;
                let border = colors.border;
                let textColor = colors.text;
                if (answered) {
                  if (i === q.answer) { bg = colors.successSoft; border = colors.success; textColor = colors.success; }
                  else if (i === selected) { bg = colors.dangerSoft; border = colors.danger; textColor = colors.danger; }
                } else if (selected === i) {
                  bg = colors.primarySoft; border = colors.primary; textColor = colors.primary;
                }
                return (
                  <Pressable
                    key={i}
                    style={[styles.option, { backgroundColor: bg, borderColor: border }]}
                    onPress={() => pick(i)}
                    disabled={answered}
                  >
                    <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
                    {answered && i === q.answer && <Ionicons name="checkmark-circle" size={18} color={colors.success} />}
                    {answered && i === selected && i !== q.answer && <Ionicons name="close-circle" size={18} color={colors.danger} />}
                  </Pressable>
                );
              })}

              {answered && (
                <Pressable style={styles.nextBtn} onPress={next}>
                  <Text style={styles.nextBtnText}>
                    {idx + 1 >= QUESTIONS.length ? 'See Result' : 'Next Question'}
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {phase === 'result' && (() => {
            const g = grade();
            const pct = Math.round((score / QUESTIONS.length) * 100);
            return (
              <View style={styles.body}>
                <Text style={styles.bigEmoji}>{g.emoji}</Text>
                <Text style={[styles.resultGrade, { color: g.color }]}>{g.label}</Text>
                <Text style={styles.resultScore}>{score}/{QUESTIONS.length}</Text>
                <Text style={styles.resultPct}>{pct}% correct</Text>
                <Pressable style={styles.playBtn} onPress={startQuiz}>
                  <Ionicons name="refresh" size={18} color={colors.white} />
                  <Text style={styles.playBtnText}>Play Again</Text>
                </Pressable>
                <Pressable onPress={onClose} style={{ marginTop: 12 }}>
                  <Text style={styles.closeText}>Back to class</Text>
                </Pressable>
              </View>
            );
          })()}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  body: { padding: 20, alignItems: 'center' },
  bigEmoji: { fontSize: 48, marginBottom: 8 },
  startTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 6 },
  startSub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  playBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', marginBottom: 8 },
  progressText: { fontSize: 13, fontWeight: '700', color: colors.muted },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timerText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  scoreText: { fontSize: 13, fontWeight: '700', color: colors.text, marginLeft: 'auto' },
  progressBar: { height: 6, backgroundColor: colors.bg, borderRadius: 3, alignSelf: 'stretch', marginBottom: 16, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  chapterTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 10,
  },
  question: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center', lineHeight: 22, marginBottom: 18, alignSelf: 'stretch' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  optionText: { fontSize: 14, fontWeight: '600', flex: 1 },
  nextBtn: {
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  nextBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  resultGrade: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  resultScore: { fontSize: 34, fontWeight: '800', color: colors.text },
  resultPct: { fontSize: 14, color: colors.muted, marginBottom: 20 },
  closeText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
});
