import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { z } from 'zod';

import { ApiError } from '../../api/client';
import {
  createWorkout,
  lastWorkoutForExercise,
  listWorkouts,
  updateWorkout,
  type CreateWorkoutInput,
  type Workout,
  type WorkoutList,
} from '../../api/workouts';
import { Banner, Button } from '../../components/ui';
import { useToast } from '../../components/Toast';
import { fromDateOnly, toDateOnly, todayDateOnly } from '../../lib/dates';
import { formatNumber } from '../../lib/format';
import { radius, size, space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';
import { homeKeys } from '../home/useHomeData';
import { workoutKeys } from './keys';
import { PrefillChip } from './PrefillChip';
import { Stepper } from './Stepper';

/**
 * MO-04 — Add Workout.
 *
 * The form mirrors the API contract field by field (docs/api.md §Workouts) and is
 * validated twice: zod gives inline messages on blur and on submit, and the server
 * stays the authority (its `details[].field` are mapped back onto the same inputs).
 *
 * Saving is optimistic: the new session is inserted at the top of the Home cache
 * immediately, then replaced by the server row and the stats are refetched. If the
 * request fails the previous cache is restored and the form stays open with the error.
 */

const MAX_SUGGESTIONS = 8;
const WEIGHT_STEP = 2.5;

const schema = z
  .object({
    exerciseName: z
      .string()
      .trim()
      .min(1, 'Name the exercise')
      .max(60, 'Use 60 characters or fewer'),
    sets: z.number().int().min(1).max(20),
    reps: z.number().int().min(1).max(100),
    weightKg: z
      .string()
      .trim()
      .min(1, 'Enter a weight')
      .regex(/^\d+(\.\d+)?$/, 'Use numbers only')
      .refine((value) => Number(value) <= 500, 'Maximum 500 kg')
      .refine((value) => Number.isInteger(Number(value) * 2), 'Use 0.5 kg steps'),
    performedAt: z
      .string()
      .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), 'Pick a date')
      .refine((value) => value <= todayDateOnly(), 'Cannot be in the future'),
    notes: z.string().max(200, 'Use 200 characters or fewer'),
  });

type FormValues = z.infer<typeof schema>;

type FormError =
  | { kind: 'banner'; message: string }
  | null;

function parseWeight(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function uniqueNames(items: Workout[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const item of items) {
    const key = item.exerciseName.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    names.push(item.exerciseName);
  }
  return names;
}

type MutationContext = {
  previous?: { pages: WorkoutList[]; pageParams: number[] };
  tempId?: number;
};

export function WorkoutForm({
  mode = 'create',
  initial,
  onCancel,
  onSaved,
}: {
  /** 'edit' reuses this form prefilled for MO-05. */
  mode?: 'create' | 'edit';
  /** The session being changed, required when mode is 'edit'. */
  initial?: Workout;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { colors, type, fonts } = useTheme();
  const toast = useToast();
  const queryClient = useQueryClient();
  const isEdit = mode === 'edit' && initial !== undefined;

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [banner, setBanner] = useState<FormError>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          exerciseName: initial.exerciseName,
          sets: initial.sets,
          reps: initial.reps,
          weightKg: String(initial.weightKg),
          performedAt: initial.performedAt,
          notes: initial.notes ?? '',
        }
      : {
          exerciseName: '',
          sets: 3,
          reps: 10,
          weightKg: '',
          performedAt: todayDateOnly(),
          notes: '',
        },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  const sets = watch('sets');
  const reps = watch('reps');
  const weightKg = watch('weightKg');
  const notes = watch('notes');
  const exerciseName = watch('exerciseName');
  const performedAt = watch('performedAt');

  // History for autocomplete: the user's 100 most recent sessions, distinct names,
  // filtered by what has been typed, at most eight suggestions (MO-04 criterion).
  const history = useQuery({
    queryKey: ['workouts', 'names'],
    queryFn: () => listWorkouts({ limit: 100 }),
    staleTime: 60_000,
  });
  const allNames = useMemo(() => uniqueNames(history.data?.items ?? []), [history.data]);
  const suggestionQuery = (exerciseName ?? '').trim().toLowerCase();
  const suggestions = useMemo(() => {
    const matches = suggestionQuery
      ? allNames.filter((name) => name.toLowerCase().includes(suggestionQuery))
      : allNames;
    return matches.slice(0, MAX_SUGGESTIONS);
  }, [allNames, suggestionQuery]);

  // MO-06 — smart prefill. Once the exercise name settles, ask for the last session
  // of that exercise (GET /api/workouts/last). The form is never blocked on it: the
  // chip simply appears when history exists, and nothing is shown when it does not.
  const [settledExercise, setSettledExercise] = useState('');
  useEffect(() => {
    const handle = setTimeout(() => setSettledExercise((exerciseName ?? '').trim()), 350);
    return () => clearTimeout(handle);
  }, [exerciseName]);

  const prefill = useQuery({
    queryKey: ['workouts', 'last', settledExercise.toLowerCase()],
    queryFn: () => lastWorkoutForExercise(settledExercise),
    enabled: !isEdit && settledExercise.length > 0 && settledExercise.length <= 60,
    staleTime: 30_000,
  });

  const lastWorkout = !isEdit ? (prefill.data ?? null) : null;

  const useLastWorkout = useCallback(() => {
    if (!lastWorkout) return;
    setValue('sets', lastWorkout.sets, { shouldValidate: true });
    setValue('reps', lastWorkout.reps, { shouldValidate: true });
    setValue('weightKg', String(lastWorkout.weightKg), { shouldValidate: true });
  }, [lastWorkout, setValue]);

  const liveVolume = sets * reps * parseWeight(weightKg ?? '');

  const adjustWeight = useCallback(
    (delta: number) => {
      const current = parseWeight(weightKg ?? '');
      const next = Math.min(500, Math.max(0, Math.round((current + delta) * 10) / 10));
      setValue('weightKg', String(next), { shouldValidate: true });
    },
    [weightKg, setValue],
  );

  const mutation = useMutation<Workout, Error, CreateWorkoutInput, MutationContext>({
    mutationFn: (input) =>
      isEdit && initial ? updateWorkout(initial.id, input) : createWorkout(input),
    onMutate: async (input) => {
      if (isEdit) return {};
      await queryClient.cancelQueries({ queryKey: homeKeys.recent });
      const previous = queryClient.getQueryData<{ pages: WorkoutList[]; pageParams: number[] }>(
        homeKeys.recent,
      );
      const temp: Workout = {
        id: -Date.now(),
        exerciseName: input.exerciseName,
        sets: input.sets,
        reps: input.reps,
        weightKg: input.weightKg,
        performedAt: input.performedAt,
        notes: input.notes ?? null,
        createdAt: new Date().toISOString(),
      };
      if (previous) {
        queryClient.setQueryData(homeKeys.recent, {
          ...previous,
          pages: previous.pages.map((page, index) =>
            index === 0 ? { ...page, items: [temp, ...page.items], total: page.total + 1 } : page,
          ),
        });
      }
      return { previous, tempId: temp.id };
    },
    onError: (error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(homeKeys.recent, context.previous);
      }
      if (error instanceof ApiError) {
        let mapped = false;
        for (const field of ['exerciseName', 'sets', 'reps', 'weightKg', 'performedAt', 'notes'] as const) {
          if (error.hasField(field)) {
            setError(field, { message: error.fieldError(field)! });
            mapped = true;
          }
        }
        setBanner(mapped ? null : { kind: 'banner', message: error.message });
      } else {
        setBanner({ kind: 'banner', message: 'Could not save the session. Please try again.' });
      }
      // MO-07: the optimistic row has been rolled back — say so instead of failing quietly.
      toast.show(isEdit ? 'Could not update the session' : 'Could not save the session');
    },
    onSuccess: (saved, _input, context) => {
      if (isEdit && initial) {
        // Put the server row straight into the detail cache so Detail shows fresh data.
        queryClient.setQueryData(workoutKeys.detail(initial.id), saved);
        toast.show('Session updated');
        onSaved();
        return;
      }
      queryClient.setQueryData(homeKeys.recent, (old?: { pages: WorkoutList[]; pageParams: number[] }) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map((item) => (item.id === context?.tempId ? saved : item)),
          })),
        };
      });
      toast.show(saved.isPersonalRecord ? 'Session saved · new personal record' : 'Session saved');
      onSaved();
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['workouts'] });
    },
  });

  const submit = handleSubmit(async (values) => {
    setBanner(null);
    const input: CreateWorkoutInput = {
      exerciseName: values.exerciseName.trim(),
      sets: values.sets,
      reps: values.reps,
      weightKg: Number(values.weightKg),
      performedAt: values.performedAt,
      notes: values.notes.trim() ? values.notes.trim() : null,
    };
    try {
      await mutation.mutateAsync(input);
    } catch {
      // onError already restored the cache and set the message.
    }
  });

  const saving = mutation.isPending || isSubmitting;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.header}>
        <Pressable
          testID="workout-cancel"
          accessibilityRole="button"
          accessibilityLabel="Cancel and go back"
          hitSlop={12}
          onPress={onCancel}
          style={styles.headerSide}
        >
          <Text style={[type.body, { color: colors.ink }]}>Cancel</Text>
        </Pressable>
        <Text style={[type.displayM, { color: colors.ink, fontSize: 26 }]}>
          {isEdit ? 'Edit session' : 'New session'}
        </Text>
        <View style={styles.headerSide} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: size.screenPad, paddingBottom: space.xxl }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {banner?.kind === 'banner' ? <Banner testID="workout-error" message={banner.message} /> : null}

          {/* Exercise with autocomplete */}
          <View style={[styles.fieldCard, { backgroundColor: colors.surface, borderColor: errors.exerciseName ? colors.accent : colors.line }]}>
            <Text style={[type.micro, { color: colors.faint }]}>EXERCISE</Text>
            <Controller
              control={control}
              name="exerciseName"
              render={({ field }) => (
                <TextInput
                  testID="workout-exercise"
                  accessibilityLabel="Exercise name"
                  placeholder="Bench Press"
                  placeholderTextColor={colors.faint}
                  value={field.value}
                  onChangeText={(value) => {
                    field.onChange(value);
                    setSuggestOpen(true);
                  }}
                  onFocus={() => setSuggestOpen(true)}
                  onBlur={() => {
                    field.onBlur();
                    setTimeout(() => setSuggestOpen(false), 180);
                  }}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="done"
                  style={[styles.exerciseInput, { color: colors.ink }]}
                />
              )}
            />
            {showSuggestions(suggestions, history.isFetching) && suggestOpen ? (
              <View style={[styles.suggestionBox, { borderTopColor: colors.line }]}>
                {suggestions.map((name) => (
                  <Pressable
                    key={name}
                    testID={`suggestion-${name}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Use ${name}`}
                    onPressIn={() => {
                      setValue('exerciseName', name, { shouldValidate: true });
                      setSuggestOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.suggestionRow,
                      { borderBottomColor: colors.line, opacity: pressed ? 0.6 : 1 },
                    ]}
                  >
                    <Text style={[type.body, { color: colors.ink }]} numberOfLines={1}>
                      {name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
          {errors.exerciseName ? (
            <Text style={[styles.errorText, { color: colors.accent }]}>{errors.exerciseName.message}</Text>
          ) : null}

          {lastWorkout ? <PrefillChip workout={lastWorkout} onUse={useLastWorkout} /> : null}

          {/* Date, sets, reps, weight */}
          <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Pressable
              testID="workout-date"
              accessibilityRole="button"
              accessibilityLabel={`Date ${performedAt}`}
              onPress={() => setShowDatePicker(true)}
              style={styles.dateRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={[type.micro, { color: colors.faint }]}>DATE</Text>
                <Text style={[type.headline, { color: colors.ink, marginTop: 4, fontWeight: '500' }]}>
                  {performedAt.replace(/-/g, '/')}
                </Text>
              </View>
              <Ionicons name="calendar-outline" size={22} color={colors.ink} />
            </Pressable>

            {showDatePicker ? (
              <DateTimePicker
                value={fromDateOnly(performedAt)}
                mode="date"
                maximumDate={new Date()}
                onChange={(event, date) => {
                  setShowDatePicker(false);
                  if (event.type === 'set' && date) {
                    setValue('performedAt', toDateOnly(date), { shouldValidate: true });
                  }
                }}
              />
            ) : null}

            <View style={[styles.divider, { backgroundColor: colors.line }]} />

            <View style={styles.stepperRow}>
              <Stepper
                testID="stepper-sets"
                label="SETS"
                value={sets}
                min={1}
                max={20}
                onChange={(value) => setValue('sets', value, { shouldValidate: true })}
              />
              <Stepper
                testID="stepper-reps"
                label="REPS"
                value={reps}
                min={1}
                max={100}
                onChange={(value) => setValue('reps', value, { shouldValidate: true })}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: colors.line }]} />

            <Text style={[type.micro, { color: colors.faint, marginBottom: space.sm }]}>WEIGHT (KG)</Text>
            <View style={styles.weightRow}>
              <Controller
                control={control}
                name="weightKg"
                render={({ field }) => (
                  <TextInput
                    testID="workout-weight"
                    accessibilityLabel="Weight in kilograms"
                    placeholder="60"
                    placeholderTextColor={colors.faint}
                    keyboardType="decimal-pad"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    style={[styles.weightInput, { color: colors.ink }]}
                  />
                )}
              />
              <Pressable
                testID="weight-minus"
                accessibilityRole="button"
                accessibilityLabel="Decrease weight"
                hitSlop={8}
                onPress={() => adjustWeight(-WEIGHT_STEP)}
                style={[styles.weightButton, { backgroundColor: colors.stepperBg }]}
              >
                <Text style={[type.headline, { color: colors.ink }]}>−</Text>
              </Pressable>
              <Pressable
                testID="weight-plus"
                accessibilityRole="button"
                accessibilityLabel="Increase weight"
                hitSlop={8}
                onPress={() => adjustWeight(WEIGHT_STEP)}
                style={[styles.weightButton, { backgroundColor: colors.stepperBg }]}
              >
                <Text style={[type.headline, { color: colors.ink }]}>+</Text>
              </Pressable>
            </View>
            {errors.weightKg ? (
              <Text style={[styles.errorText, { color: colors.accent }]}>{errors.weightKg.message}</Text>
            ) : null}
            {errors.performedAt ? (
              <Text style={[styles.errorText, { color: colors.accent }]}>{errors.performedAt.message}</Text>
            ) : null}
          </View>

          {/* Notes */}
          <View style={[styles.notesCard, { backgroundColor: colors.surface, borderColor: errors.notes ? colors.accent : colors.line }]}>
            <Text style={[type.micro, { color: colors.faint }]}>NOTES</Text>
            <Controller
              control={control}
              name="notes"
              render={({ field }) => (
                <TextInput
                  testID="workout-notes"
                  accessibilityLabel="Notes"
                  placeholder="Optional — how it felt, tempo, RPE..."
                  placeholderTextColor={colors.faint}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  multiline
                  maxLength={200}
                  textAlignVertical="top"
                  style={[styles.notesInput, { color: colors.ink }]}
                />
              )}
            />
            <View style={styles.notesMeta}>
              <Text style={[type.micro, { color: errors.notes ? colors.accent : colors.faint }]}>
                {errors.notes ? errors.notes.message : `${(notes ?? '').length}/200`}
              </Text>
            </View>
          </View>

          {/* Live volume */}
          <View style={styles.volumeRow}>
            <Text style={[type.body, { color: colors.muted }]}>Session volume</Text>
            <Text style={[type.title, { color: colors.ink, fontWeight: '700' }]} testID="workout-volume">
              {formatNumber(liveVolume)} kg
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.line, backgroundColor: colors.bg }]}>
          <Button
            testID="workout-save"
            label={saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save session'}
            onPress={submit}
            loading={saving}
            disabled={saving}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function showSuggestions(suggestions: string[], loading: boolean): boolean {
  return suggestions.length > 0 || loading;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: size.screenPad,
    paddingTop: space.sm,
    paddingBottom: space.md,
  },
  headerSide: { width: 72 },
  fieldCard: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
  },
  exerciseInput: { ...{ fontSize: 22, lineHeight: 30 }, paddingVertical: 6 },
  suggestionBox: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 6 },
  suggestionRow: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  errorText: { ...{ fontSize: 13, lineHeight: 19 }, marginTop: 6, marginLeft: 4 },
  group: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginTop: space.md,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 14 },
  stepperRow: { flexDirection: 'row', gap: space.md },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  weightInput: { flex: 1, fontSize: 22, lineHeight: 30, paddingVertical: 4 },
  weightButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesCard: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
    marginTop: space.md,
  },
  notesInput: { minHeight: 96, fontSize: 16, lineHeight: 24, marginTop: 6, paddingVertical: 4 },
  notesMeta: { alignItems: 'flex-end' },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space.xxl,
    paddingTop: space.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'transparent',
  },
  footer: {
    paddingHorizontal: size.screenPad,
    paddingTop: space.md,
    paddingBottom: space.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
