import { SiteHeader } from "@/components/site-header";
import { CategoryTable } from "@/features/category/CategoryTable";
import { CategoryPagination } from "@/features/category/CategoryPagination";
import { PAGE_SIZE } from "../utils/constants";
import { CategoryTableToolbar } from "@/features/category/CategoryTableToolbar";
import { CategoryColumns } from "@/features/category/categoryColumns";
import { useCategories } from "@/features/category/useCategories";
import { CategoryForm } from "@/features/category/CategoryForm";
import { Button } from "@/components/ui/button";

const CategoriesPage = () => {
  const { data, isLoading } = useCategories();

  if (isLoading) return <div>Loading...</div>;
  return (
    <>
      <SiteHeader title="Categories" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-center mb-4">
                <CategoryTableToolbar />
                <CategoryForm>
                  <Button>Add Category</Button>
                </CategoryForm>
              </div>

              <CategoryTable
                columns={CategoryColumns}
                data={data?.data ?? []}
              />

              <CategoryPagination
                totalCount={data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoriesPage;
