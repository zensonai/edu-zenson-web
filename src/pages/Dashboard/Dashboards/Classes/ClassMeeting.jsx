
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    FaVideo,
    FaExternalLinkAlt,
    FaRecordVinyl,
    FaStop,
    FaDownload,
    FaUsers,
    FaShieldAlt,
    FaMicrophone,
    FaClock,
    FaCircle,
    FaGraduationCap,
    FaChalkboardTeacher,
    FaInfoCircle,
    FaCheckCircle,
    FaCopy
} from 'react-icons/fa'

const ClassMeeting = () => {
    const { class_name } = useParams()
    const token = localStorage.getItem('access_token')
    const navigate = useNavigate()

    const meetingName = decodeURIComponent(class_name || 'Classroom')
        .replace(/_/g, ' ')
        .trim()

    const roomName = meetingName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'Classroom'
    const meetingUrl = `https://jitsi.riot.im/${encodeURIComponent(roomName)}`

    const [recording, setRecording] = useState(false)
    const [recordedUrl, setRecordedUrl] = useState('')
    const [error, setError] = useState('')
    const [elapsed, setElapsed] = useState(0)
    const [meetingStarted, setMeetingStarted] = useState(false)
    const [copyMessage, setCopyMessage] = useState('')

    const recorderRef = useRef(null)
    const streamRef = useRef(null)
    const chunksRef = useRef([])
    const timerRef = useRef(null)
    const recordedUrlRef = useRef('')

    useEffect(() => {
        if (!token) {
            navigate('/', { replace: true })
        }
    }, [token, navigate])

    useEffect(() => {
        return () => {
            if (recorderRef.current?.state === 'recording') {
                recorderRef.current.stop()
            }

            streamRef.current?.getTracks().forEach(track => track.stop())
            clearInterval(timerRef.current)

            if (recordedUrlRef.current) {
                URL.revokeObjectURL(recordedUrlRef.current)
            }
        }
    }, [])

    const formatTime = (seconds) => {
        const hours = Math.floor(seconds / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)
        const secs = seconds % 60

        return [hours, minutes, secs]
            .map(value => String(value).padStart(2, '0'))
            .join(':')
    }

    const startMeeting = () => {
        setError('')

        const meetingWindow = window.open(
            meetingUrl,
            '_blank',
            'noopener,noreferrer'
        )

        if (meetingWindow) {
            setMeetingStarted(true)
        } else {
            setError('Please allow pop-ups to open the classroom meeting.')
        }
    }

    const copyMeetingLink = async () => {
        try {
            await navigator.clipboard.writeText(meetingUrl)
            setCopyMessage('Meeting link copied!')
            setError('')

            setTimeout(() => {
                setCopyMessage('')
            }, 3000)
        } catch {
            setError('Unable to copy the meeting link. Please copy it manually.')
        }
    }

    const startRecording = async () => {
        try {
            setError('')
            setElapsed(0)

            if (!navigator.mediaDevices?.getDisplayMedia) {
                throw new Error('Screen recording is not supported in this browser.')
            }

            if (recordedUrlRef.current) {
                URL.revokeObjectURL(recordedUrlRef.current)
                recordedUrlRef.current = ''
            }

            setRecordedUrl('')
            chunksRef.current = []

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            })

            streamRef.current = stream

            const mimeTypes = [
                'video/webm;codecs=vp9,opus',
                'video/webm;codecs=vp8,opus',
                'video/webm'
            ]

            const supportedMimeType = mimeTypes.find(type =>
                MediaRecorder.isTypeSupported(type)
            )

            const recorder = supportedMimeType
                ? new MediaRecorder(stream, { mimeType: supportedMimeType })
                : new MediaRecorder(stream)

            recorderRef.current = recorder

            recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    chunksRef.current.push(event.data)
                }
            }

            recorder.onstop = () => {
                clearInterval(timerRef.current)

                const blob = new Blob(chunksRef.current, {
                    type: recorder.mimeType || 'video/webm'
                })

                if (blob.size > 0) {
                    const url = URL.createObjectURL(blob)
                    recordedUrlRef.current = url
                    setRecordedUrl(url)
                } else {
                    setError('No recording data was captured.')
                }

                stream.getTracks().forEach(track => track.stop())
                streamRef.current = null
                setRecording(false)
            }

            recorder.onerror = () => {
                setError('Recording failed. Please try again.')
                clearInterval(timerRef.current)
                setRecording(false)
            }

            recorder.start(1000)
            setRecording(true)

            timerRef.current = setInterval(() => {
                setElapsed(previous => previous + 1)
            }, 1000)

            stream.getVideoTracks()[0]?.addEventListener('ended', () => {
                if (recorder.state === 'recording') {
                    recorder.stop()
                }
            })

        } catch (error) {
            streamRef.current?.getTracks().forEach(track => track.stop())
            streamRef.current = null
            clearInterval(timerRef.current)
            setRecording(false)

            if (error.name === 'NotAllowedError') {
                setError('Screen recording permission was denied.')
            } else {
                setError(error.message || 'Unable to start recording.')
            }
        }
    }

    const stopRecording = () => {
        if (recorderRef.current?.state === 'recording') {
            recorderRef.current.stop()
        }
    }

    const downloadRecording = () => {
        if (!recordedUrl) return

        const link = document.createElement('a')
        link.href = recordedUrl
        link.download = `${roomName}-${Date.now()}.webm`

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="border-b border-slate-200 bg-white px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-xl text-white shadow-lg shadow-violet-200">
                            <FaVideo />
                        </div>

                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                                Online Learning Platform
                            </p>
                            <h1 className="text-xl font-black text-slate-900">
                                Classroom Meeting
                            </h1>
                        </div>
                    </div>

                    <div className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${
                        recording
                            ? 'border-red-200 bg-red-50 text-red-600'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}>
                        <FaCircle className="text-[8px]" />
                        {recording ? 'RECORDING IN PROGRESS' : 'CLASSROOM READY'}
                    </div>
                </div>
            </div>

            <div className="space-y-6 p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Current Classroom
                                </p>

                                <h2 className="break-words text-2xl font-black text-slate-900">
                                    {meetingName}
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Meeting ID: {roomName}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-violet-50 p-4 text-2xl text-violet-600">
                                <FaUsers />
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={startMeeting}
                                className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
                            >
                                <FaVideo />
                                Start / Join Class
                                <FaExternalLinkAlt className="text-xs" />
                            </button>

                            <button
                                type="button"
                                onClick={copyMeetingLink}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                                <FaCopy />
                                Copy Meeting Link
                            </button>
                        </div>

                        {copyMessage && (
                            <p className="mt-3 text-sm font-semibold text-emerald-600">
                                <FaCheckCircle className="mr-1 inline" />
                                {copyMessage}
                            </p>
                        )}
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-violet-200">
                        <div className="flex items-center justify-between">
                            <FaShieldAlt className="text-2xl text-violet-200" />
                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                                Classroom
                            </span>
                        </div>

                        <h3 className="mt-5 text-lg font-black">
                            Meeting Information
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-violet-100">
                            This classroom meeting is shared between the lecturer and enrolled students.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-lg font-black text-slate-900">
                                    Session Recording
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Record the classroom session
                                </p>
                            </div>

                            <div className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                                recording
                                    ? 'bg-red-50 text-red-600'
                                    : 'bg-slate-100 text-slate-500'
                            }`}>
                                <FaCircle className="text-[8px]" />
                                {recording ? 'RECORDING LIVE' : 'NOT RECORDING'}
                            </div>
                        </div>

                        <div className="mt-6 rounded-2xl bg-slate-50 p-6">
                            <div className="flex flex-col items-center justify-center text-center">
                                <div className={`flex h-20 w-20 items-center justify-center rounded-full ${
                                    recording
                                        ? 'animate-pulse bg-red-100 text-red-600'
                                        : 'bg-violet-100 text-violet-600'
                                }`}>
                                    <FaRecordVinyl className="text-3xl" />
                                </div>

                                <h4 className="mt-4 text-3xl font-black tabular-nums text-slate-900">
                                    {formatTime(elapsed)}
                                </h4>

                                <p className="mt-2 text-sm text-slate-500">
                                    {recording
                                        ? 'Your classroom session is being recorded'
                                        : 'Recording duration'}
                                </p>

                                <div className="mt-6 flex w-full flex-wrap justify-center gap-3">
                                    {!recording ? (
                                        <button
                                            type="button"
                                            onClick={startRecording}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700"
                                        >
                                            <FaRecordVinyl />
                                            Start Recording
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={stopRecording}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-black"
                                        >
                                            <FaStop />
                                            Stop Recording
                                        </button>
                                    )}

                                    {recordedUrl && (
                                        <button
                                            type="button"
                                            onClick={downloadRecording}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700"
                                        >
                                            <FaDownload />
                                            Download Recording
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                                {error}
                            </div>
                        )}

                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <FaMicrophone className="mt-1 shrink-0 text-amber-600" />
                            <p className="text-xs leading-5 text-amber-800">
                                Start recording before opening the class. Select your entire screen in the browser sharing dialog. Enable system audio sharing if your browser provides that option. Selecting only a browser tab will not capture a meeting opened in another tab.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <FaClock />
                                </div>

                                <h3 className="font-black text-slate-900">
                                    Session Status
                                </h3>
                            </div>

                            <div className="mt-5 space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm text-slate-500">Classroom</span>
                                    <span className="break-words text-right text-sm font-bold text-slate-800">
                                        {meetingName}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-500">Meeting</span>
                                    <span className={`text-xs font-bold ${meetingStarted ? 'text-emerald-600' : 'text-slate-400'}`}>
                                        {meetingStarted ? 'Opened' : 'Not started'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-500">Recording</span>
                                    <span className={`text-xs font-bold ${
                                        recording
                                            ? 'text-red-600'
                                            : recordedUrl
                                                ? 'text-emerald-600'
                                                : 'text-slate-400'
                                    }`}>
                                        {recording ? 'Active' : recordedUrl ? 'Completed' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-violet-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                <FaChalkboardTeacher className="text-xl" />
                            </div>

                            <div>
                                <h3 className="font-black text-slate-900">
                                    Lecturer Instructions
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Follow these steps before and during the class
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">
                                    1
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Start Recording First
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Click Start Recording. Select your entire screen and enable system audio sharing if available.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">
                                    2
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Start the Classroom Meeting
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        After recording starts, click Start / Join Class and enter the meeting.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">
                                    3
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Prepare the Lesson
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Check your microphone, camera, internet connection and presentation materials before teaching.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">
                                    4
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Conduct the Lesson
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Share learning materials, explain the lesson, interact with students and monitor questions.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">
                                    5
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        End and Save the Recording
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        End the meeting, return to this page, click Stop Recording and download the recording.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                                <FaGraduationCap className="text-xl" />
                            </div>

                            <div>
                                <h3 className="font-black text-slate-900">
                                    Student Instructions
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Guidelines for attending the online classroom
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                                    1
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Join Using the Classroom Link
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Use the meeting link provided by your institute or lecturer.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                                    2
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Use Your Correct Identity
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Enter your correct name so the lecturer can identify you.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                                    3
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Check Your Microphone and Camera
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Check your devices before joining. Keep your microphone muted unless you need to speak.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                                    4
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Participate Respectfully
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Pay attention, avoid interrupting and use the meeting chat or raise-hand feature when appropriate.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                                    5
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">
                                        Follow Recording and Privacy Rules
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        Do not independently record, distribute or share classroom content without permission.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <FaInfoCircle className="mt-0.5 shrink-0 text-blue-600" />
                    <div>
                        <p className="text-sm font-bold text-blue-900">
                            Important Recording Information
                        </p>
                        <p className="mt-1 text-sm leading-5 text-blue-800">
                            Recordings are processed in your browser and downloaded to your device as WebM files. They are not automatically uploaded to the institute server. Recording audio depends on browser and operating-system screen-sharing support.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ClassMeeting
