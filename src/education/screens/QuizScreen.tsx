import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from "react-native";
import quizzes from "../data/quizzes.json";
import { useEdu } from "../EduContext";

type Question = { q: string; choices: string[]; answerIndex: number };
interface SiteQuiz { title: string; questions: Question[] }

type AllQuizzes = Record<string, SiteQuiz>;

export default function QuizScreen({ route }: any) {
  const { siteId } = route.params;
  const { saveAttempt } = useEdu();

  const quiz = (quizzes as AllQuizzes)[siteId];
  const questions = useMemo(() => quiz?.questions ?? [], [quiz]);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  if (!quiz) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Sin quiz disponible</Text>
        <Text style={styles.emptySub}>Pronto agregaremos preguntas para este sitio.</Text>
      </View>
    );
  }

  const submit = async () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.answerIndex) correct += 1;
    });
    const ratio = questions.length > 0 ? correct / questions.length : 0;
    await saveAttempt(siteId, ratio);
    Alert.alert("Resultado", `Puntaje: ${correct}/${questions.length} (${Math.round(ratio * 100)}%)`);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        contentContainerStyle={styles.list}
        data={questions}
        keyExtractor={(_, idx) => String(idx)}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <Text style={styles.q}>{index + 1}. {item.q}</Text>
            {item.choices.map((c, i) => {
              const selected = answers[index] === i;
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.choice, selected ? styles.choiceSel : null]}
                  onPress={() => setAnswers((prev) => ({ ...prev, [index]: i }))}
                >
                  <Text style={[styles.choiceText, selected ? styles.choiceTextSel : null]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      />
      <View style={styles.footer}>
        <TouchableOpacity style={styles.submit} onPress={submit}>
          <Text style={styles.submitText}>Enviar respuestas</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 100 },
  card: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  q: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  choice: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginTop: 8,
  },
  choiceSel: { backgroundColor: "#dbeafe", borderColor: "#93c5fd" },
  choiceText: { color: "#374151" },
  choiceTextSel: { color: "#1d4ed8", fontWeight: "600" },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: "#F3F4F6",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  submit: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#16a34a",
  },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  emptySub: { color: "#6B7280", textAlign: "center" },
});
