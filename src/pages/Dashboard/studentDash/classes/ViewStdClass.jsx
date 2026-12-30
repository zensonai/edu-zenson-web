
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { FaBookOpen, FaClock, FaUsers, FaChalkboardUser } from 'react-icons/fa6'
import API from '../../../../services/api'
import DefaultButton from '../../../../component/Buttons/DefaultButton'

const ViewStdClass = () => {
    const [loadError, setLoadError] = useState('')
    const { id } = useParams()

    const token = localStorage.getItem('access_token')

    const [stdclass, setStdclass] = useState()
    const [currentTime, setCurrentTime] = useState(Date.now())

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(Date.now())
        }, 30000)

        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        const fetechstdclass = async () => {
            setLoadError('')

            try {
                const res = await API.get(`/classes/student-class/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                console.log(res.data.result)

                if (res.data.success === true) {
                    setStdclass(res.data.result)
                }
            } catch (err) {
                const message = err.response?.data?.message

                setLoadError(
                    Array.isArray(message)
                        ? message.join(' ')
                        : message || 'Unable to load this record. Please try again.'
                )
            }
        }

        if (token && id) fetechstdclass()
    }, [token, id])

    const now = new Date(currentTime)
    const currentDay = now.getDay()
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    const isClassAvailable = stdclass?.schedule?.some(schedule => {
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
        const [endHour, endMinute] = schedule.endTime.split(':').map(Number)

        const startMinutes = startHour * 60 + startMinute
        const endMinutes = endHour * 60 + endMinute

        return (
            schedule.day === currentDay &&
            currentMinutes >= startMinutes &&
            currentMinutes < endMinutes
        )
    })

    if (loadError) {
        return (
            <div className="w-full bg-white p-4">
                <p role="alert" className="text-sm text-slate-700">
                    {loadError}
                </p>
            </div>
        )
    }

    if (!stdclass) {
        return (
            <div className="flex min-h-[400px] items-center justify-center bg-white">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                        <FaBookOpen className="h-5 w-5" />
                    </div>

                    <p className="mt-3 text-sm font-bold text-violet-900">
                        Loading class...
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full bg-white p-3 sm:p-4">

            <div className="mb-6 rounded-2xl bg-gradient-to-br from-violet-50 via-white to-cyan-50 p-5 ring-1 ring-violet-100/70 sm:p-6">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="flex min-w-0 items-start gap-3">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                            <FaBookOpen className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">

                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-400">
                                My Class
                            </p>

                            <h1 className="mt-1 break-all text-xl font-black tracking-tight text-violet-950">
                                {stdclass.class_name || '-'}
                            </h1>

                            <p className="mt-1 break-all text-sm font-medium leading-5 text-slate-400">
                                {stdclass.description || 'No description available'}
                            </p>

                        </div>

                    </div>

                    <span className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[9px] font-black uppercase tracking-wider ${
                        stdclass.continue
                            ? 'bg-lime-50 text-lime-700'
                            : 'bg-amber-50 text-amber-600'
                    }`}>

                        <span className={`h-1.5 w-1.5 rounded-full ${
                            stdclass.continue
                                ? 'bg-lime-500'
                                : 'bg-amber-500'
                        }`} />

                        {stdclass.continue ? 'Every Week' : 'One Time'}

                    </span>

                </div>

            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-violet-100/70">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-500">
                            <FaChalkboardUser className="h-4 w-4" />
                        </div>

                        <div>
                            <p className="text-[9px] font-black uppercase tracking-wider text-violet-400">
                                Teacher
                            </p>

                            <p className="mt-1 break-all text-sm font-black text-violet-950">
                                {stdclass.teacher?.userId?.email || '-'}
                            </p>
                        </div>

                    </div>

                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-violet-100/70">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-500">
                            <FaUsers className="h-4 w-4" />
                        </div>

                        <div>
                            <p className="text-[9px] font-black uppercase tracking-wider text-cyan-500">
                                Students
                            </p>

                            <p className="mt-1 text-sm font-black text-violet-950">
                                {stdclass.students?.length || 0} Students
                            </p>
                        </div>

                    </div>

                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-violet-100/70">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-50 text-lime-600">
                            <FaClock className="h-4 w-4" />
                        </div>

                        <div>
                            <p className="text-[9px] font-black uppercase tracking-wider text-lime-600">
                                Schedule
                            </p>

                            <p className="mt-1 text-sm font-black text-violet-950">
                                {stdclass.schedule?.length || 0} Days
                            </p>
                        </div>

                    </div>

                </div>

            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-violet-100/70">

                    <div className="mb-4 flex items-center gap-2">
                        <FaClock className="h-3.5 w-3.5 text-cyan-500" />

                        <h2 className="text-sm font-black text-violet-950">
                            Class Schedule
                        </h2>
                    </div>

                    <div className="flex flex-col gap-2">

                        {stdclass.schedule?.length > 0 ? (

                            stdclass.schedule.map((schedule, index) => (

                                <div
                                    key={schedule._id || index}
                                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 ${
                                        schedule.day === currentDay && isClassAvailable
                                            ? 'bg-lime-50'
                                            : 'bg-cyan-50'
                                    }`}
                                >

                                    <div>
                                        <p className="text-[10px] font-black text-cyan-700">
                                            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][schedule.day]}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-white px-2.5 py-1.5">
                                        <p className="text-[10px] font-black text-cyan-600">
                                            {schedule.startTime} - {schedule.endTime}
                                        </p>
                                    </div>

                                </div>

                            ))

                        ) : (

                            <p className="py-5 text-center text-xs font-medium text-slate-400">
                                No schedule available
                            </p>

                        )}

                    </div>

                </div>

                <div className="">
                    <div className="pt-4">

                        {isClassAvailable ? (

                            <a
                                href={`/dashboard/class-meeting/${encodeURIComponent(stdclass.class_name.replace(/\s+/g, '_'))}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <DefaultButton
                                    label="Join Class"
                                    type="button"
                                />
                            </a>

                        ) : (

                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <p className="text-sm font-bold text-amber-700">
                                    Class Currently Unavailable
                                </p>

                                <p className="mt-1 text-xs leading-5 text-amber-600">
                                    You can only join this class during its scheduled days and times.
                                </p>
                            </div>

                        )}

                    </div>
                </div>

            </div>
        </div>
    )
}

export default ViewStdClass
