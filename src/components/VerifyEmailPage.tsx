import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthRepository } from '../infrastructure/repositories/AuthRepository';
import { getErrorMessage } from '../utils/api';

type Status = 'loading' | 'success' | 'error';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('กำลังยืนยันอีเมล...');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('ไม่พบโทเคนยืนยันอีเมลในลิงก์');
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await AuthRepository.verifyEmail(token);
        if (cancelled) return;
        setStatus('success');
        setMessage(res.message);
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setMessage(getErrorMessage(err) || 'ยืนยันอีเมลไม่สำเร็จ');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center space-y-5">
        <div
          className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${
            status === 'loading'
              ? 'bg-[#F0F0F0]'
              : status === 'success'
                ? 'bg-emerald-50'
                : 'bg-red-50'
          }`}
        >
          {status === 'loading' && (
            <span className="w-6 h-6 rounded-full border-2 border-[#CDCDCD] border-t-[#111] animate-spin" />
          )}
          {status === 'success' && (
            <span className="text-emerald-600 text-2xl font-bold">✓</span>
          )}
          {status === 'error' && (
            <span className="text-red-600 text-2xl font-bold">!</span>
          )}
        </div>

        <h1 className="text-[22px] font-bold text-[#111] tracking-tight">
          {status === 'loading'
            ? 'กำลังยืนยันอีเมล'
            : status === 'success'
              ? 'ยืนยันอีเมลสำเร็จ'
              : 'ยืนยันอีเมลไม่สำเร็จ'}
        </h1>
        <p className="text-[14px] text-[#767676] leading-relaxed">{message}</p>

        {status !== 'loading' && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-full bg-[#F0F0F0] text-[#111] text-[14px] font-semibold cursor-pointer hover:bg-[#E2E2E2]"
            >
              กลับหน้าหลัก
            </button>
            {status === 'success' && (
              <button
                type="button"
                onClick={() => navigate('/', { state: { openAuth: 'login' } })}
                className="px-5 py-2.5 rounded-full bg-[#E60023] text-white text-[14px] font-semibold cursor-pointer hover:bg-[#AD081B]"
              >
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
