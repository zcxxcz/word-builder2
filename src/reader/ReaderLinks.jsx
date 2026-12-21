import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ReaderLinks({ userId }) {
    const [books, setBooks] = useState([]);
    useEffect(() => {
        let disposed = false;
        if (userId) {
            supabase
                .from('user_readers')
                .select('slug,title,user_id')
                .eq('user_id', userId)
                .then(({ data }) => {
                    if (!disposed) setBooks(data || []);
                });
        }
        return () => {
            disposed = true;
        };
    }, [userId]);
    return books
        .filter((b) => b.user_id === userId)
        .map((b) => (
            <Link key={b.slug} className="reader-link" to={'/reader/' + encodeURIComponent(b.slug)}>
                <span>原著阅读 · {b.title}</span>
                <span>中英对照 →</span>
            </Link>
        ));
}
