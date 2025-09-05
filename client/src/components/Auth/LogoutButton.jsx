import { useState } from 'react';
import { useSetAtom } from 'jotai';
import { Button } from '@/components/ui/button';
import { clearAuthStateAtom } from '@/lib/auth.atoms';
import { useLogout } from '@/hooks/use-auth';

const LogoutButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const clearAuthState = useSetAtom(clearAuthStateAtom);
  const { mutateAsync } = useLogout();

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await mutateAsync();
    } catch (error) {
      // Even if API call fails, clear local state
      clearAuthState();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      variant="secondary" 
      onClick={handleLogout}
      disabled={isLoading}
    >
      {isLoading ? 'Logging out...' : 'Logout'}
    </Button>
  );
};

export default LogoutButton;
