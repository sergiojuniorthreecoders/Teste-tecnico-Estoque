'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Mode = 'login' | 'register';

export default function LoginPage() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<Mode>('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (mode === 'login') await login(username, password);
            else await register(username, password);
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })
                ?.response?.data?.message ?? 'Algo deu errado';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-300 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">

                <div className="flex flex-col items-center mb-6">
                    <img
                        src="/imagem_radar_saude.png"
                        alt="Radar Saúde"
                        className="h-20 w-auto object-contain mb-3"
                    />
                </div>

                <div className=" rounded-2xl  p-8 [&_label]:text-blue-800">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <Input
                            label="Usuário"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="usuario"
                            required
                            className="bg-blue-800 border-blue-600 text-blue-800 placeholder:text-blue-600 focus:ring-blue-600 focus:border-blue-600"
                        />
                        <Input
                            label="Senha"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••"
                            required
                            className="bg-blue-800 border-blue-600 text-blue-800 placeholder:text-blue-600 focus:ring-blue-600 focus:border-blue-600"
                        />
                        {error && (
                            <p className="text-sm text-white bg-red-500/30 border border-red-400/50 rounded-lg px-3 py-2">
                                {error}
                            </p>
                        )}
                        <Button
                            type="submit"
                            loading={loading}
                            className="w-full mt-1 !bg-blue-800 !text-white hover:!bg-blue-700"
                        >
                            {mode === 'login' ? 'Entrar' : 'Criar conta'}
                        </Button>
                    </form>

                    <p className="text-sm text-center text-blue-500 mt-5">
                        {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}{' '}
                        <button
                            type="button"
                            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                            className="text-blue-800 hover:underline font-medium"
                        >
                            {mode === 'login' ? 'Registrar' : 'Entrar'}
                        </button>
                    </p>
                </div>

            </div>
        </div>
    );
}
