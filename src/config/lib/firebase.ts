import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp 
} from 'firebase/firestore'
import { db } from '../firebase.config'
import type { 
  Interview, 
  CreateInterviewRequest, 
  UpdateInterviewRequest,
  Answer,
  CreateAnswerRequest,
  Feedback,
  CreateFeedbackRequest,
  InterviewSession,
  CreateSessionRequest
} from '../../types'

// Collection names
const INTERVIEWS_COLLECTION = 'interviews'
const ANSWERS_COLLECTION = 'answers'
const FEEDBACK_COLLECTION = 'feedback'
const SESSIONS_COLLECTION = 'sessions'

// Interview Service
export const interviewService = {
  async create(data: CreateInterviewRequest, userId: string): Promise<Interview> {
    const interviewData = {
      ...data,
      userId,
      status: 'draft' as const,
      questions: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }

    const docRef = await addDoc(collection(db, INTERVIEWS_COLLECTION), interviewData)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      throw new Error('Failed to create interview')
    }

    return {
      id: docRef.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
      updatedAt: docSnap.data().updatedAt.toDate(),
      completedAt: docSnap.data().completedAt?.toDate(),
    } as Interview
  },

  async getAll(userId: string): Promise<Interview[]> {
    try {
      const q = query(
        collection(db, INTERVIEWS_COLLECTION),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      )

      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate(),
        updatedAt: doc.data().updatedAt.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      } as Interview))
    } catch (err: any) {
      // Firestore sometimes requires a composite index for where + orderBy queries.
      // If that happens, fall back to a client-side filter to avoid blocking the UI.
      console.warn('Firestore query failed, falling back to client-side filtering:', err)

      const snapshot = await getDocs(collection(db, INTERVIEWS_COLLECTION))
      const items = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
          updatedAt: doc.data().updatedAt.toDate(),
          completedAt: doc.data().completedAt?.toDate(),
        } as Interview))
        .filter(i => i.userId === userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

      return items
    }
  },

  async getByUserId(userId: string): Promise<Interview[]> {
    return this.getAll(userId)
  },

  async getById(id: string): Promise<Interview | null> {
    const docRef = doc(db, INTERVIEWS_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
      updatedAt: docSnap.data().updatedAt.toDate(),
      completedAt: docSnap.data().completedAt?.toDate(),
    } as Interview
  },

  async update(id: string, data: Partial<UpdateInterviewRequest>): Promise<void> {
    const docRef = doc(db, INTERVIEWS_COLLECTION, id)
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  },

  async delete(id: string): Promise<void> {
    const docRef = doc(db, INTERVIEWS_COLLECTION, id)
    await deleteDoc(docRef)
  },

  async addQuestions(id: string, questions: any[]): Promise<void> {
    const docRef = doc(db, INTERVIEWS_COLLECTION, id)
    await updateDoc(docRef, {
      questions,
      status: 'ready',
      updatedAt: Timestamp.now(),
    } as any)
  },

  async updateStatus(id: string, status: 'draft' | 'ready' | 'in_progress' | 'completed'): Promise<void> {
    const docRef = doc(db, INTERVIEWS_COLLECTION, id)
    await updateDoc(docRef, {
      status,
      updatedAt: Timestamp.now(),
      ...(status === 'completed' && { completedAt: Timestamp.now() }),
    })
  },
}

// Answer Service
export const answerService = {
  async create(data: CreateAnswerRequest): Promise<Answer> {
    const answerData = {
      ...data,
      createdAt: Timestamp.now(),
    }

    const docRef = await addDoc(collection(db, ANSWERS_COLLECTION), answerData)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      throw new Error('Failed to create answer')
    }

    return {
      id: docRef.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as Answer
  },

  async getByInterviewId(interviewId: string): Promise<Answer[]> {
    try {
      const q = query(
        collection(db, ANSWERS_COLLECTION),
        where('interviewId', '==', interviewId),
        orderBy('createdAt', 'asc')
      )

      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate(),
      } as Answer))
    } catch (err: any) {
      console.warn('Firestore query failed, falling back to client-side filtering:', err)
      const snapshot = await getDocs(collection(db, ANSWERS_COLLECTION))
      return snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
        } as Answer))
        .filter(a => a.interviewId === interviewId)
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    }
  },

  async getById(id: string): Promise<Answer | null> {
    const docRef = doc(db, ANSWERS_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as Answer
  },

  async update(id: string, data: Partial<Answer>): Promise<void> {
    const docRef = doc(db, ANSWERS_COLLECTION, id)
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  },

  async delete(id: string): Promise<void> {
    const docRef = doc(db, ANSWERS_COLLECTION, id)
    await deleteDoc(docRef)
  },
}

// Feedback Service
export const feedbackService = {
  async create(data: CreateFeedbackRequest): Promise<Feedback> {
    const feedbackData = {
      ...data,
      createdAt: Timestamp.now(),
    }

    const docRef = await addDoc(collection(db, FEEDBACK_COLLECTION), feedbackData)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      throw new Error('Failed to create feedback')
    }

    return {
      id: docRef.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as Feedback
  },

  async getByInterviewId(interviewId: string): Promise<Feedback[]> {
    try {
      const q = query(
        collection(db, FEEDBACK_COLLECTION),
        where('interviewId', '==', interviewId),
        orderBy('createdAt', 'desc')
      )

      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate(),
      } as Feedback))
    } catch (err: any) {
      console.warn('Firestore query failed, falling back to client-side filtering:', err)
      const snapshot = await getDocs(collection(db, FEEDBACK_COLLECTION))
      return snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
        } as Feedback))
        .filter(f => f.interviewId === interviewId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    }
  },

  async getById(id: string): Promise<Feedback | null> {
    const docRef = doc(db, FEEDBACK_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as Feedback
  },

  async update(id: string, data: Partial<Feedback>): Promise<void> {
    const docRef = doc(db, FEEDBACK_COLLECTION, id)
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  },

  async delete(id: string): Promise<void> {
    const docRef = doc(db, FEEDBACK_COLLECTION, id)
    await deleteDoc(docRef)
  },
}

// Session Service
export const sessionService = {
  async create(data: CreateSessionRequest): Promise<InterviewSession> {
    const sessionData = {
      ...data,
      createdAt: Timestamp.now(),
    }

    const docRef = await addDoc(collection(db, SESSIONS_COLLECTION), sessionData)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      throw new Error('Failed to create session')
    }

    return {
      id: docRef.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
      startedAt: docSnap.data().startedAt?.toDate(),
      endedAt: docSnap.data().endedAt?.toDate(),
    } as InterviewSession
  },

  async getByInterviewId(interviewId: string): Promise<InterviewSession[]> {
    try {
      const q = query(
        collection(db, SESSIONS_COLLECTION),
        where('interviewId', '==', interviewId),
        orderBy('createdAt', 'desc')
      )

      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate(),
        startedAt: doc.data().startedAt?.toDate(),
        endedAt: doc.data().endedAt?.toDate(),
      } as InterviewSession))
    } catch (err: any) {
      console.warn('Firestore query failed, falling back to client-side filtering:', err)
      const snapshot = await getDocs(collection(db, SESSIONS_COLLECTION))
      return snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
          startedAt: doc.data().startedAt?.toDate(),
          endedAt: doc.data().endedAt?.toDate(),
        } as InterviewSession))
        .filter(s => s.interviewId === interviewId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    }
  },

  async getById(id: string): Promise<InterviewSession | null> {
    const docRef = doc(db, SESSIONS_COLLECTION, id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
      startedAt: docSnap.data().startedAt?.toDate(),
      endedAt: docSnap.data().endedAt?.toDate(),
    } as InterviewSession
  },

  async update(id: string, data: Partial<InterviewSession>): Promise<void> {
    const docRef = doc(db, SESSIONS_COLLECTION, id)
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  },

  async delete(id: string): Promise<void> {
    const docRef = doc(db, SESSIONS_COLLECTION, id)
    await deleteDoc(docRef)
  },
}