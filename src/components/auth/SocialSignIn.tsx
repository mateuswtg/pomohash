import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Chrome } from 'lucide-react';

const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: window.location.origin,
        },
    });
};

export function SocialSignIn() {
    return (
        <>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                        Ou continue com
                    </span>
                </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                <Chrome className="mr-2 h-4 w-4" />
                Google
            </Button>
        </>
    );
}