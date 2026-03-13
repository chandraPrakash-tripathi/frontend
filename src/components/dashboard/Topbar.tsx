'use client'
import {  useState } from 'react'
import { getUser } from '@/lib/auth'
import { User } from '@/types'
import Image from 'next/image'

export default function TopBar({ title }: { title: string }) {
  const [user] = useState<User | null>(getUser())

  return (
    <header className="h-16 bg-[#1a1d27] border-b border-gray-800 flex items-center justify-between px-6">
      <h1 className="text-white font-semibold text-lg">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-sm">{user?.email}</span>
        {user?.picture ? (
          <Image
            src={user.picture}
            alt={user.name}
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-medium">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
        )}
      </div>
    </header>
  )
}