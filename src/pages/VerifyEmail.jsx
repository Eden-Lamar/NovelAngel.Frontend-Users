import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Spinner } from '@heroui/spinner';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import api from '../api/axiosInstance';
import { useAuth } from '../context/useAuth';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { isAuthenticated, refreshUser } = useAuth();

  const [status, setStatus] = useState(token ? 'verifying' : 'error'); // 'verifying' | 'success' | 'error'
  const [message, setMessage] =useState(
    token ? 'Verifying your email address...' : 'Missing verification token.'
  );
  const hasCalledVerify = useRef(false);

  useEffect(() => {
    if (!token) return;
    if (hasCalledVerify.current) return; // Silent exit on StrictMode second pass
    hasCalledVerify.current = true;

    api.get(`/user/verify-email/${token}`)
      .then(async (res) => {
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
        if (isAuthenticated && refreshUser) {
          await refreshUser();
        }
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.response?.data?.message || 'Verification link is invalid or has expired.'
        );
      });

  }, [token, isAuthenticated, refreshUser]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="max-w-md w-full border border-cyan-500/40">
        <CardBody className="p-8 text-center space-y-4">
          {status === 'verifying' && (
            <>
              <Spinner size="lg" color="warning" />
              <h2 className="text-xl font-bold">Verifying Email...</h2>
              <p className="text-sm text-gray-500">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <FaCheckCircle className="text-5xl text-green-500 mx-auto" />
              <h2 className="text-2xl font-bold text-gold">Email Verified!</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">{message}</p>
              <Button as={Link} to="/rewards" color="warning" className="w-full font-semibold">
                Go to Rewards Hub
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <FaTimesCircle className="text-5xl text-red-500 mx-auto" />
              <h2 className="text-2xl font-bold text-red-500">Verification Failed</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">{message}</p>
              <Button as={Link} to="/" variant="bordered" color="primary" className="w-full">
                Back to Home
              </Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}