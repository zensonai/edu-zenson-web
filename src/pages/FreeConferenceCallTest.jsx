
import React, { useRef, useState } from 'react'
import {
    FaVideo,
    FaExternalLinkAlt,
    FaRecordVinyl,
    FaStop,
    FaDownload
} from 'react-icons/fa'

const FreeConferenceCallTest = () => {
    const [meetingName, setMeetingName] = useState('')
    const [recording, setRecording] = useState(false)
    const [recordedUrl, setRecordedUrl] = useState('')
    const [error, setError] = useState('')

    const recorderRef = useRef(null)
    const streamRef = useRef(null)
    const chunksRef = useRef([])

    const joinMeeting = () => {
        const room = meetingName.trim().replace(/[^a-zA-Z0-9_-]/g, '')

        if (!room) {
            alert('Please enter a valid classroom meeting name.')
            return
        }

        const meetingUrl = `https://jitsi.riot.im/${encodeURIComponent(room)}`

        window.open(meetingUrl, '_blank', 'noopener,noreferrer')
    }

    const startRecording = async () => {
        try {
            setError('')
            setRecordedUrl('')

            if (!navigator.mediaDevices?.getDisplayMedia) {
                throw new Error('Screen recording is not supported in this browser.')
            }

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    displaySurface: 'browser'
                },
                audio: true
            })

            streamRef.current = stream
            chunksRef.current = []

            const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
                ? 'video/webm;codecs=vp9,opus'
                : 'video/webm'

            const recorder = new MediaRecorder(stream, { mimeType })

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data)
                }
            }

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, {
                    type: 'video/webm'
                })

                const url = URL.createObjectURL(blob)
                setRecordedUrl(url)

                stream.getTracks().forEach(track => track.stop())
                streamRef.current = null
                setRecording(false)
            }

            recorder.onerror = () => {
                setError('Recording failed.')
                setRecording(false)
            }

            recorderRef.current = recorder
            recorder.start(1000)
            setRecording(true)

            stream.getVideoTracks()[0].addEventListener('ended', () => {
                if (recorder.state === 'recording') {
                    recorder.stop()
                }
            })

        } catch (error) {
            setError(error.message || 'Unable to start recording.')
            setRecording(false)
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
        link.download = `${meetingName || 'classroom-meeting'}-${Date.now()}.webm`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 shadow-sm ring-1 ring-violet-100">
            <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <FaVideo />
                </div>

                <div>
                    <h2 className="text-lg font-black text-violet-950">
                        Classroom Video Meeting
                    </h2>
                    <p className="text-xs text-slate-400">
                        Join and record your online classroom
                    </p>
                </div>
            </div>

            <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                    Classroom Meeting Name
                </label>

                <input
                    type="text"
                    value={meetingName}
                    onChange={(e) => setMeetingName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') joinMeeting()
                    }}
                    placeholder="APIIT-MScSE-Classroom-2026-Test001"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
            </div>

            <button
                type="button"
                onClick={joinMeeting}
                disabled={!meetingName.trim()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <FaExternalLinkAlt />
                Join Classroom
            </button>

            <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="mb-3 text-sm font-bold text-slate-700">
                    Meeting Recording
                </h3>

                {!recording ? (
                    <button
                        type="button"
                        onClick={startRecording}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
                    >
                        <FaRecordVinyl />
                        Start Recording
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={stopRecording}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-3 text-sm font-bold text-white hover:bg-slate-900"
                    >
                        <FaStop />
                        Stop Recording
                    </button>
                )}

                {recording && (
                    <p className="mt-3 text-center text-sm font-semibold text-red-600">
                        ● Recording in progress
                    </p>
                )}

                {error && (
                    <p className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {recordedUrl && (
                    <button
                        type="button"
                        onClick={downloadRecording}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                        <FaDownload />
                        Download Recording
                    </button>
                )}
            </div>
        </div>
    )
}

export default FreeConferenceCallTest
