'use client'

import { useState, useEffect } from 'react'
import { User, Briefcase, Users, Globe, Save, Loader2, X, Plus, Trash2 } from 'lucide-react'

interface Contact {
  name: string
  email: string
  relationship: string
}

interface Profile {
  fullName: string
  nickname: string
  phone: string
  dateOfBirth: string
  jobTitle: string
  department: string
  companyName: string
  managerName: string
  managerEmail: string
  workEmail: string
  contacts: Contact[]
  preferredTone: string
  preferredLanguage: string
  signatureStyle: string
  companyAddress: string
}

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function ProfileSettings({ isOpen, onClose }: Props) {
  const [profile, setProfile] = useState<Profile>({
    fullName: '',
    nickname: '',
    phone: '',
    dateOfBirth: '',
    jobTitle: '',
    department: '',
    companyName: '',
    managerName: '',
    managerEmail: '',
    workEmail: '',
    contacts: [],
    preferredTone: 'professional',
    preferredLanguage: 'en',
    signatureStyle: '',
    companyAddress: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<'personal' | 'work' | 'contacts' | 'preferences'>('personal')

  useEffect(() => {
    if (isOpen) {
      fetchProfile()
    }
  }, [isOpen])

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile')
      const data = await res.json()
      if (data.profile) {
        setProfile(data.profile)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (error) {
      console.error('Failed to save profile:', error)
    } finally {
      setSaving(false)
    }
  }

  const addContact = () => {
    setProfile(prev => ({
      ...prev,
      contacts: [...prev.contacts, { name: '', email: '', relationship: 'colleague' }]
    }))
  }

  const removeContact = (index: number) => {
    setProfile(prev => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index)
    }))
  }

  const updateContact = (index: number, field: keyof Contact, value: string) => {
    setProfile(prev => ({
      ...prev,
      contacts: prev.contacts.map((c, i) => i === index ? { ...c, [field]: value } : c)
    }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-royal-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-royal-200">
          <div>
            <h2 className="text-xl font-bold text-white">Profile Settings</h2>
            <p className="text-sm text-slate-500">Help AI understand you better for personalized responses</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-white rounded-lg hover:bg-royal-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-royal-200">
          {[
            { id: 'personal', label: 'Personal', icon: User },
            { id: 'work', label: 'Work', icon: Briefcase },
            { id: 'contacts', label: 'Contacts', icon: Users },
            { id: 'preferences', label: 'Preferences', icon: Globe },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-primary-400 border-b-2 border-primary-500'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : (
            <>
              {/* Personal Tab */}
              {activeTab === 'personal' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500 mb-4">
                    This info helps AI generate personalized emails and documents with your actual details.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={profile.fullName}
                        onChange={(e) => setProfile(p => ({ ...p, fullName: e.target.value }))}
                        className="input"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Nickname</label>
                      <input
                        type="text"
                        value={profile.nickname}
                        onChange={(e) => setProfile(p => ({ ...p, nickname: e.target.value }))}
                        className="input"
                        placeholder="Johnny"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Phone</label>
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))}
                        className="input"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={profile.dateOfBirth}
                        onChange={(e) => setProfile(p => ({ ...p, dateOfBirth: e.target.value }))}
                        className="input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Work Tab */}
              {activeTab === 'work' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500 mb-4">
                    Work details for professional emails, leave applications, and work communications.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Job Title</label>
                      <input
                        type="text"
                        value={profile.jobTitle}
                        onChange={(e) => setProfile(p => ({ ...p, jobTitle: e.target.value }))}
                        className="input"
                        placeholder="Software Engineer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Department</label>
                      <input
                        type="text"
                        value={profile.department}
                        onChange={(e) => setProfile(p => ({ ...p, department: e.target.value }))}
                        className="input"
                        placeholder="Engineering"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Company Name</label>
                      <input
                        type="text"
                        value={profile.companyName}
                        onChange={(e) => setProfile(p => ({ ...p, companyName: e.target.value }))}
                        className="input"
                        placeholder="Acme Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Manager's Name</label>
                      <input
                        type="text"
                        value={profile.managerName}
                        onChange={(e) => setProfile(p => ({ ...p, managerName: e.target.value }))}
                        className="input"
                        placeholder="Mr. Sharma"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Manager's Email</label>
                      <input
                        type="email"
                        value={profile.managerEmail}
                        onChange={(e) => setProfile(p => ({ ...p, managerEmail: e.target.value }))}
                        className="input"
                        placeholder="manager@company.com"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Work Email</label>
                      <input
                        type="email"
                        value={profile.workEmail}
                        onChange={(e) => setProfile(p => ({ ...p, workEmail: e.target.value }))}
                        className="input"
                        placeholder="john.doe@company.com"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Company Address</label>
                      <textarea
                        value={profile.companyAddress}
                        onChange={(e) => setProfile(p => ({ ...p, companyAddress: e.target.value }))}
                        className="input"
                        rows={2}
                        placeholder="123 Business Park, City"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Contacts Tab */}
              {activeTab === 'contacts' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500 mb-4">
                    Add frequent contacts so AI can help you compose messages to them.
                  </p>
                  {profile.contacts.map((contact, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 bg-royal-100 rounded-xl">
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={contact.name}
                          onChange={(e) => updateContact(index, 'name', e.target.value)}
                          className="input"
                          placeholder="Name"
                        />
                        <input
                          type="email"
                          value={contact.email}
                          onChange={(e) => updateContact(index, 'email', e.target.value)}
                          className="input"
                          placeholder="Email"
                        />
                        <select
                          value={contact.relationship}
                          onChange={(e) => updateContact(index, 'relationship', e.target.value)}
                          className="input"
                        >
                          <option value="manager">Manager</option>
                          <option value="colleague">Colleague</option>
                          <option value="hr">HR</option>
                          <option value="client">Client</option>
                          <option value="friend">Friend</option>
                          <option value="family">Family</option>
                        </select>
                      </div>
                      <button
                        onClick={() => removeContact(index)}
                        className="p-2 text-slate-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addContact}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-primary-400 hover:text-primary-300"
                  >
                    <Plus className="w-4 h-4" />
                    Add Contact
                  </button>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500 mb-4">
                    Set your preferences for how AI communicates with you.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Preferred Tone</label>
                      <select
                        value={profile.preferredTone}
                        onChange={(e) => setProfile(p => ({ ...p, preferredTone: e.target.value }))}
                        className="input"
                      >
                        <option value="professional">Professional</option>
                        <option value="friendly">Friendly</option>
                        <option value="formal">Formal</option>
                        <option value="casual">Casual</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Preferred Language</label>
                      <select
                        value={profile.preferredLanguage}
                        onChange={(e) => setProfile(p => ({ ...p, preferredLanguage: e.target.value }))}
                        className="input"
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Email Signature Style</label>
                      <textarea
                        value={profile.signatureStyle}
                        onChange={(e) => setProfile(p => ({ ...p, signatureStyle: e.target.value }))}
                        className="input"
                        rows={3}
                        placeholder="Best regards,
John Doe
Software Engineer"
                      />
                      <p className="text-xs text-slate-400 mt-1">How you typically sign off emails</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-royal-200 bg-royal-100/50">
          <p className="text-xs text-slate-400">
            Your data is private and only used to personalize AI responses
          </p>
          <button
            onClick={saveProfile}
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <>
                <Save className="w-4 h-4" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
