import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import UserModel from "@/models/User";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  await connectDB();

  const user = await UserModel.findById(session!.user.id).lean();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tu perfil</h1>
        <p className="mt-1 text-sm text-muted">
          El motor de matching de IA compara estas habilidades contra cada oferta que añades.
        </p>
      </div>

      <ProfileForm
        initialProfile={JSON.parse(
          JSON.stringify(
            user?.profile ?? { headline: "", yearsExperience: 0, skills: [], rawCvText: "" }
          )
        )}
      />
    </div>
  );
}
