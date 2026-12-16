import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FadeIn } from '@/components/motion/fade-in';
import { ApiStatus } from '@/features/health/api-status';

export default function Home() {
  return (
    <Container component="main" maxWidth="md" sx={{ py: 8 }}>
      <FadeIn>
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Typography variant="h3" component="h1">
            {{PROJECT_NAME}}
          </Typography>
          <ApiStatus />
        </Stack>
      </FadeIn>
    </Container>
  );
}
