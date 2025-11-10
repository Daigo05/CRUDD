<?php
namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Throwable;

class StudentController extends Controller
{
    private function ok(array $data = []): JsonResponse
    {
        return response()->json(['ok' => true] + $data);
    }

    private function err(string $msg, int $code = 400): JsonResponse
    {
        return response()->json(['ok' => false, 'error' => $msg], $code);
    }

    public function index(): JsonResponse
    {
        $rows = Student::query()->select('id','name','email','course','year')->orderBy('id')->get();
        return $this->ok(['students' => $rows]);
    }

    public function add(Request $request): JsonResponse
    {
        $items = $request->input('items', []);
        if (!is_array($items) || empty($items)) {
            return $this->err('No items to add');
        }
        DB::beginTransaction();
        try {
            foreach ($items as $it) {
                $name = trim((string)($it['name'] ?? ''));
                $email = trim((string)($it['email'] ?? ''));
                $course = trim((string)($it['course'] ?? ''));
                $year = trim((string)($it['year'] ?? ''));
                if ($name !== '' && $email !== '') {
                    Student::create(compact('name','email','course','year'));
                }
            }
            DB::commit();
            return $this->ok();
        } catch (Throwable $e) {
            DB::rollBack();
            return $this->err('Failed to add: ' . $e->getMessage(), 500);
        }
    }

    public function update(Request $request): JsonResponse
    {
        $updates = $request->input('updates', []);
        if (!is_array($updates) || empty($updates)) {
            return $this->err('No updates provided');
        }
        DB::beginTransaction();
        try {
            foreach ($updates as $u) {
                $id = (int)($u['id'] ?? 0);
                if ($id <= 0) { continue; }
                $name = trim((string)($u['name'] ?? ''));
                $email = trim((string)($u['email'] ?? ''));
                $course = trim((string)($u['course'] ?? ''));
                $year = trim((string)($u['year'] ?? ''));
                if ($name !== '' && $email !== '') {
                    Student::where('id', $id)->update(compact('name','email','course','year'));
                }
            }
            DB::commit();
            return $this->ok();
        } catch (Throwable $e) {
            DB::rollBack();
            return $this->err('Failed to update: ' . $e->getMessage(), 500);
        }
    }

    public function delete(Request $request): JsonResponse
    {
        $ids = $request->input('ids', []);
        if (!is_array($ids) || empty($ids)) {
            return $this->err('No ids provided');
        }
        $ids = array_values(array_filter(array_map('intval', $ids), fn($v) => $v > 0));
        if (empty($ids)) {
            return $this->err('No valid ids');
        }
        try {
            Student::whereIn('id', $ids)->delete();
            return $this->ok();
        } catch (Throwable $e) {
            return $this->err('Failed to delete: ' . $e->getMessage(), 500);
        }
    }
}
