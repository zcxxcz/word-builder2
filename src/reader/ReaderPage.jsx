import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import Reader from './Reader';

export default function ReaderPage() {
    const userId = useAuthStore((s) => s.user?.id);
    const { slug } = useParams();
    if (!userId) return null;
    return <PrivateBook key={userId + ':' + slug} userId={userId} slug={slug} />;
}

function PrivateBook({ userId, slug }) {
    const [result, setResult] = useState(null);
    const navigate = useNavigate();
    const rate = useSettingsStore((s) => s.settings.tts_rate);
    useEffect(() => {
        const controller = new AbortController();
        const query = (table, columns) =>
            supabase
                .from(table)
                .select(columns)
                .eq('user_id', userId)
                .eq('slug', slug)
                .abortSignal(controller.signal)
                .maybeSingle();
        Promise.all([
            query('user_readers', 'content,illustrations'),
            query('user_reader_progress', 'progress'),
        ]).then(([book, history]) => {
            if (controller.signal.aborted) return;
            if (book.error || history.error) setResult({ error: '暂时无法加载，请刷新重试。' });
            else if (!book.data) setResult({ error: '这本书未加入当前账号的书架。' });
            else setResult({ ...book.data, initial: history.data?.progress || {} });
        });
        return () => controller.abort();
    }, [userId, slug]);

    async function save(progress) {
        const { error } = await supabase.from('user_reader_progress').upsert(
            {
                user_id: userId,
                slug,
                progress,
                updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,slug' },
        );
        if (error) throw error;
    }
    if (!result || result.error)
        return (
            <div className="rk">
                <p style={{ paddingBlock: 32 }}>{result?.error || '正在打开原著…'}</p>
                <Link to="/">返回今日</Link>
            </div>
        );
    return (
        <Reader
            book={result.content}
            pictures={result.illustrations}
            initial={result.initial}
            onSave={save}
            onExit={() => navigate('/')}
            rate={rate}
        />
    );
}
